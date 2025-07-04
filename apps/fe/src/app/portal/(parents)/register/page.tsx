import { redirect } from 'next/navigation';
import { checkAuth } from '@/lib/auth/utils';
import { SupabaseRegistrationFormPersistenceService } from '@/lib/registration/infra/supabase';
import { RegistrationFormRepository } from '@/lib/registration/registration';
import { clientFromServerContext } from '@/lib/supabase/server';

const currentYear = new Date().getFullYear();

async function getFirstIncompleteStep(userId: string): Promise<string> {
  const supabase = await clientFromServerContext();

  const registrationFormPersistenceService =
    new SupabaseRegistrationFormPersistenceService(supabase);
  const registrationFormRepository = new RegistrationFormRepository(
    registrationFormPersistenceService,
  );

  // Get or create current year's registration form
  const registrationForms =
    await registrationFormRepository.getRegistrationFormsByUserId(userId);
  const currentRegistrationForm = registrationForms.find(
    (form) => form.schoolYear === currentYear,
  );

  if (!currentRegistrationForm) {
    // No form exists, start from the beginning
    return 'parent-info';
  }

  // Check profile completion
  const { data: profileData } = await supabase
    .schema('public')
    .from('profiles')
    .select('first_name, last_name, phone_number')
    .eq('id', userId)
    .maybeSingle();

  if (
    !profileData?.first_name ||
    !profileData?.last_name ||
    !profileData?.phone_number
  ) {
    return 'parent-info';
  }

  // Check if students exist
  const students = await currentRegistrationForm.getStudents();
  if (students.length === 0) {
    return 'student-info';
  }

  // Check if all students have required fields
  const hasIncompleteStudents = students.some(
    (student) => !student.name || !student.schoolId || !student.routeOptionId,
  );
  if (hasIncompleteStudents) {
    return 'student-info';
  }

  // Door-to-door is optional, so we check if they've visited it by checking the next steps

  // Check terms acceptance
  if (!currentRegistrationForm.termsAcceptedAt) {
    // If they haven't been to door-to-door yet, send them there
    return 'door-to-door';
  }

  // Check payment policy acceptance
  if (!currentRegistrationForm.paymentPolicyAcceptedAt) {
    return 'payment-policy';
  }

  // Check if form is submitted
  const { data: formData } = await supabase
    .schema('public')
    .from('registration_forms')
    .select('submitted_at')
    .eq('id', currentRegistrationForm.id)
    .single();

  if (!formData?.submitted_at) {
    return 'order-summary';
  }

  // Form is complete, go to confirmation
  return 'confirmation';
}

export default async function RegisterPage() {
  const { user } = await checkAuth();

  if (!user) {
    // This shouldn't happen as the parent layout checks auth
    redirect('/portal/register/parent-info');
  }

  // Determine the first incomplete step
  const firstIncompleteStep = await getFirstIncompleteStep(user.id);

  // Redirect to the appropriate step
  redirect(`/portal/register/${firstIncompleteStep}`);
}
