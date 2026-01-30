import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { RegistrationClosed } from '@/components/pages/registration/RegistrationClosed';
import { RegistrationForm } from '@/components/pages/registration/RegistrationForm';
import { checkAuth } from '@/lib/auth/utils';
import { SupabaseRegistrationFormPersistenceService } from '@/lib/registration/infra/supabase';
import { RegistrationFormRepository } from '@/lib/registration/registration';
import { clientFromServerContext } from '@/lib/supabase/server';
import { getTermsAndConditionsContent } from '@/lib/terms/server';

interface PageProps {
  params: Promise<{ step: string }>;
}

// Define valid steps
const VALID_STEPS = [
  'parent-info',
  'student-info',
  'door-to-door',
  'terms-and-conditions',
  'payment-policy',
  'order-summary',
  'confirmation',
];

// Map step names to step numbers for backwards compatibility
const STEP_NAME_TO_NUMBER: Record<string, number> = {
  'parent-info': 0,
  'student-info': 1,
  'door-to-door': 2,
  'terms-and-conditions': 3,
  'payment-policy': 4,
  'order-summary': 5,
  confirmation: 6,
};

// Step descriptions for metadata
const STEP_DESCRIPTIONS: Record<string, string> = {
  'parent-info':
    'Enter your parent contact information for school bus registration.',
  'student-info': 'Provide student details and select schools and routes.',
  'door-to-door': 'Configure door-to-door service options for your students.',
  'terms-and-conditions': 'Review and accept our terms and conditions.',
  'payment-policy': 'Review the payment policy and billing information.',
  'order-summary': 'Review your registration details and pricing.',
  confirmation: 'View your registration confirmation and receipt.',
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { step: stepName } = await params;
  const stepDescription =
    STEP_DESCRIPTIONS[stepName] || 'School bus registration';

  return {
    title: `Registration: ${stepName.replace('-', ' ').replace(/\b\w/g, (l) => l.toUpperCase())} | DNW Bus`,
    description: stepDescription,
    robots: 'noindex, nofollow', // Private registration pages shouldn't be indexed
  };
}

export default async function RegisterStepPage({ params }: PageProps) {
  const { step } = await params;
  const supabase = await clientFromServerContext();
  const { user } = await checkAuth();

  if (!user) {
    // This should not happen as the parent layout checks authentication
    // but we need to handle it to avoid runtime errors
    return null;
  }

  // Validate step parameter
  if (!VALID_STEPS.includes(step)) {
    // Redirect to first step if invalid step
    redirect('/portal/register/parent-info');
  }

  // Fetch the active school year
  const { data: activeSchoolYear } = await supabase
    .from('school_years')
    .select('id, name, is_active, deposit_per_child_units')
    .eq('is_active', true)
    .maybeSingle();

  // If no active school year, show registration closed page
  if (!activeSchoolYear) {
    return <RegistrationClosed />;
  }

  const registrationFormPersistenceService =
    new SupabaseRegistrationFormPersistenceService(supabase);
  const registrationFormRepository = new RegistrationFormRepository(
    registrationFormPersistenceService,
  );

  const registrationForms =
    await registrationFormRepository.getRegistrationFormsByUserId(user.id);
  let currentRegistrationForm = registrationForms.find(
    (form) => form.schoolYear === activeSchoolYear.id,
  );

  if (!currentRegistrationForm) {
    currentRegistrationForm =
      await registrationFormRepository.createRegistrationForm(
        user.id,
        activeSchoolYear.id,
      );
  }

  const students = await currentRegistrationForm.getStudents();

  const { data: profileData } = await supabase
    .schema('public')
    .from('profiles')
    .select('id, first_name, last_name, prefix, phone_number')
    .eq('id', user?.id)
    .maybeSingle();

  const { data: addressesData } = await supabase
    .schema('public')
    .from('addresses')
    .select(
      'id, address_text, address_type, latitude, longitude, address_line1, address_line2, city, state, zip, country',
    )
    .eq('user_id', user?.id)
    .eq('address_type', 'primary')
    .maybeSingle();

  const data = {
    ...profileData,
    address: addressesData?.address_text,
    address_components: {
      addressLine1: addressesData?.address_line1,
      addressLine2: addressesData?.address_line2,
      city: addressesData?.city,
      state: addressesData?.state,
      zip: addressesData?.zip,
      country: addressesData?.country,
      latitude: addressesData?.latitude,
      longitude: addressesData?.longitude,
    },
    email: user.email,
    id: currentRegistrationForm.id,
    students: (students || []).map((student) => student.toDto()),
    termsAcceptedAt: currentRegistrationForm.termsAcceptedAt,
    paymentPolicyAcceptedAt: currentRegistrationForm.paymentPolicyAcceptedAt,
  };

  const { data: schoolsData = [] } = await supabase
    .schema('public')
    .from('schools')
    .select('id, name, code, type, disclaimer')
    .eq('is_active', true);

  const { data: routeOptionsData = [] } = await supabase
    .schema('public')
    .from('route_options')
    .select(
      'id, name, price_units, price_currency, is_door_to_door_offered, door_to_door_price_per_family_units, door_to_door_price_per_student_units',
    );

  // Filter out route options linked to inactive routes
  const { data: inactiveRoutesData } = await supabase
    .schema('public')
    .from('routes')
    .select('id')
    .eq('is_active', false);
  const inactiveRoutes = inactiveRoutesData ?? [];

  let inactiveRouteOptionIds = new Set<number>();
  if (inactiveRoutes.length > 0) {
    const { data: inactiveRunsData } = await supabase
      .schema('public')
      .from('route_runs')
      .select('id')
      .in(
        'route_id',
        inactiveRoutes.map((r) => r.id),
      );
    const inactiveRuns = inactiveRunsData ?? [];

    if (inactiveRuns.length > 0) {
      const { data: inactiveEntitlementsData } = await supabase
        .schema('public')
        .from('route_option_entitlements')
        .select('route_option_id')
        .in(
          'route_run_id',
          inactiveRuns.map((r) => r.id),
        );

      inactiveRouteOptionIds = new Set(
        (inactiveEntitlementsData ?? []).map((e) => e.route_option_id),
      );
    }
  }

  const activeRouteOptionsData = (routeOptionsData ?? []).filter(
    (ro) => !inactiveRouteOptionIds.has(ro.id),
  );

  const { data: routeOptionsBySchoolData = [] } = await supabase
    .schema('public')
    .from('school_route_options')
    .select('id, school_id, route_option_id');

  const routeOptionsById =
    activeRouteOptionsData?.reduce(
      (acc, curr) => {
        acc[curr.id] = curr;
        return acc;
      },
      {} as Record<
        string,
        {
          id: number;
          name: string;
          price_units: number;
          price_currency: string;
          is_door_to_door_offered: boolean;
          door_to_door_price_per_family_units: number | null;
          door_to_door_price_per_student_units: number | null;
        }
      >,
    ) ?? {};

  const routeOptionsBySchool =
    routeOptionsBySchoolData?.reduce(
      (acc, curr) => {
        if (!acc[curr.school_id]) {
          acc[curr.school_id] = [];
        }
        if (routeOptionsById[curr.route_option_id]) {
          acc[curr.school_id].push(routeOptionsById[curr.route_option_id]);
        }
        return acc;
      },
      {} as Record<
        string,
        {
          id: number;
          name: string;
          price_units: number;
          price_currency: string;
          is_door_to_door_offered: boolean;
          door_to_door_price_per_family_units: number | null;
          door_to_door_price_per_student_units: number | null;
        }[]
      >,
    ) ?? {};

  // Pre-load terms content for SSR if we're on the terms step
  let termsContent: string | undefined;
  if (step === 'terms-and-conditions') {
    termsContent = await getTermsAndConditionsContent();
  }

  return (
    <RegistrationForm
      initialData={data}
      schools={
        schoolsData as {
          id: number;
          name: string;
          code: string;
          type: string;
          disclaimer?: string;
        }[]
      }
      routeOptionsBySchool={routeOptionsBySchool}
      currentStep={STEP_NAME_TO_NUMBER[step]}
      termsContent={termsContent}
      schoolYear={currentRegistrationForm.schoolYear}
      depositPerChildUnits={activeSchoolYear.deposit_per_child_units}
    />
  );
}
