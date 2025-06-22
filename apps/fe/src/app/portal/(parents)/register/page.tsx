import { RegistrationForm } from '@/components/pages/registration/RegistrationForm';
import { checkAuth } from '@/lib/auth/utils';
import { SupabaseRegistrationFormPersistenceService } from '@/lib/registration/infra/supabase';
import { RegistrationFormRepository } from '@/lib/registration/registration';
import { clientFromServerContext } from '@/lib/supabase/server';

const currentYear = new Date().getFullYear();

export default async function RegisterPage() {
  const supabase = await clientFromServerContext();
  const { user } = await checkAuth();

  if (!user) {
    // This should not happen as the parent layout checks authentication
    // but we need to handle it to avoid runtime errors
    return null;
  }

  const registrationFormPersistenceService =
    new SupabaseRegistrationFormPersistenceService(supabase);
  const registrationFormRepository = new RegistrationFormRepository(
    registrationFormPersistenceService,
  );

  const registrationForms =
    await registrationFormRepository.getRegistrationFormsByUserId(user.id);
  let currentRegistrationForm = registrationForms.find(
    (form) => form.schoolYear === currentYear,
  );

  if (!currentRegistrationForm) {
    currentRegistrationForm =
      await registrationFormRepository.createRegistrationForm(
        user.id,
        currentYear,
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
    students: students.map((student) => student.toDto()),
  };

  const { data: schoolsData = [] } = await supabase
    .schema('public')
    .from('schools')
    .select('id, name, code, type, disclaimer');

  const { data: routeOptionsData = [] } = await supabase
    .schema('public')
    .from('route_options')
    .select(
      'id, name, price_units, price_currency, is_door_to_door_offered, door_to_door_price_per_family_units, door_to_door_price_per_student_units',
    );

  const { data: routeOptionsBySchoolData = [] } = await supabase
    .schema('public')
    .from('school_route_options')
    .select('id, school_id, route_option_id');

  const routeOptionsById = routeOptionsData!.reduce(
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
  );

  const routeOptionsBySchool = routeOptionsBySchoolData!.reduce(
    (acc, curr) => {
      if (!acc[curr.school_id]) {
        acc[curr.school_id] = [];
      }
      acc[curr.school_id].push(routeOptionsById[curr.route_option_id]);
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
  );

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
    />
  );
}
