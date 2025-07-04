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

  // Get registered students with their schools and routes
  const { data: students } = await supabase
    .schema('public')
    .from('students')
    .select(
      `
      id,
      name,
      school_id,
      route_option_id,
      is_door_to_door,
      schools (name),
      route_options (name, price_units, price_currency)
    `,
    )
    .eq('registration_form_id', registrationForm.id);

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
          },
        })) || []
      }
      userEmail={user.email || ''}
    />
  );
}
