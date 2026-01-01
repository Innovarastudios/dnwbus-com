import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { RegistrationConfirmation } from '@/components/pages/registration/RegistrationConfirmation';
import { checkAuth } from '@/lib/auth/utils';
import { clientFromServerContext } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Registration Confirmation | DNW Bus',
  description: 'Your school bus registration has been submitted successfully.',
  robots: 'noindex, nofollow',
};

export default async function ConfirmationPage() {
  const { user } = await checkAuth();

  if (!user) {
    redirect('/login');
  }

  const supabase = await clientFromServerContext();
  const currentYear = new Date().getFullYear();

  // Get the submitted registration form
  const { data: registrationForm } = await supabase
    .schema('public')
    .from('registration_forms')
    .select('id, submitted_at, school_year')
    .eq('user_id', user.id)
    .eq('school_year', currentYear)
    .single();

  if (!registrationForm || !registrationForm.submitted_at) {
    // No submitted form found, redirect to registration
    redirect('/portal/register');
  }

  // Get parent profile
  const { data: profile } = await supabase
    .schema('public')
    .from('profiles')
    .select('first_name, last_name, prefix, phone_number')
    .eq('id', user.id)
    .single();

  // Get registered students first
  const { data: studentsData, error: studentsError } = await supabase
    .schema('public')
    .from('students')
    .select('*')
    .eq('registration_form_id', registrationForm.id);

  if (studentsError) {
    console.error('Error fetching students:', studentsError);
  }

  // Now fetch the related data for each student
  const students = await Promise.all(
    (studentsData || []).map(async (student) => {
      // Fetch school data
      const { data: school } = await supabase
        .schema('public')
        .from('schools')
        .select('name')
        .eq('id', student.school_id)
        .single();

      // Fetch materialized pricing if available (for submitted registrations)
      const { data: materializedPricing } = await supabase
        .schema('public')
        .from('student_route_options')
        .select(
          'name, price_units, price_currency, is_door_to_door_offered, door_to_door_price_per_family_units, door_to_door_price_per_student_units',
        )
        .eq('student_id', student.id)
        .maybeSingle();

      // Fall back to route_options if not materialized
      let routeOption = materializedPricing;
      if (!routeOption) {
        const { data: currentRouteOption } = await supabase
          .schema('public')
          .from('route_options')
          .select(
            'name, price_units, price_currency, is_door_to_door_offered, door_to_door_price_per_family_units, door_to_door_price_per_student_units',
          )
          .eq('id', student.route_option_id)
          .single();
        routeOption = currentRouteOption;
      }

      return {
        ...student,
        schools: school || { name: 'Unknown School' },
        route_options: routeOption || {
          name: 'Unknown Route',
          price_units: 0,
          price_currency: 'CAD',
          is_door_to_door_offered: false,
          door_to_door_price_per_family_units: null,
          door_to_door_price_per_student_units: null,
        },
      };
    }),
  );

  console.log('Processed students:', students);

  return (
    <RegistrationConfirmation
      parentName={`${profile?.prefix || ''} ${profile?.first_name} ${profile?.last_name}`.trim()}
      submittedAt={registrationForm.submitted_at}
      students={
        students?.map((s) => ({
          ...s,
          schools: s.schools as unknown as { name: string },
          route_options: s.route_options as unknown as {
            name: string;
            price_units: number;
            price_currency: string;
            is_door_to_door_offered: boolean;
            door_to_door_price_per_family_units: number | null;
            door_to_door_price_per_student_units: number | null;
          },
        })) || []
      }
      userEmail={user.email || ''}
    />
  );
}
