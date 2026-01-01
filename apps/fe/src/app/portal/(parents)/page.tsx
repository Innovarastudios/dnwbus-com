import { formatRelative } from 'date-fns';
import { Button, Container, Paper, Stack, Text } from '@mantine/core';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { RegistrationClosed } from '@/components/pages/registration/RegistrationClosed';
import { checkAuth } from '@/lib/auth/utils';
import { SupabaseRegistrationFormPersistenceService } from '@/lib/registration/infra/supabase';
import { RegistrationFormRepository } from '@/lib/registration/registration';
import { clientFromServerContext } from '@/lib/supabase/server';

export default async function Page() {
  const supabase = await clientFromServerContext();
  const registrationFormPersistenceService =
    new SupabaseRegistrationFormPersistenceService(supabase);
  const registrationFormRepository = new RegistrationFormRepository(
    registrationFormPersistenceService,
  );
  const { user } = await checkAuth();

  if (!user) {
    return (
      <EmptyState
        title="Authentication Required"
        description="Please log in to view your registrations."
        buttonText="Log In"
        buttonHref="/login"
        illustrationType="NoData"
      />
    );
  }

  // Fetch the active school year
  const { data: activeSchoolYear } = await supabase
    .from('school_years')
    .select('id, name, is_active')
    .eq('is_active', true)
    .maybeSingle();

  // If no active school year, show registration closed page
  if (!activeSchoolYear) {
    return <RegistrationClosed />;
  }

  const registrationForms =
    await registrationFormRepository.getRegistrationFormsByUserId(user.id);

  const currentRegistrationForm = (registrationForms || []).find(
    (form) => form.schoolYear === activeSchoolYear.id,
  );

  if (!currentRegistrationForm) {
    return (
      <EmptyState
        title="Let's get you registered"
        description={`You haven't registered yet for the ${activeSchoolYear.name} school year. Once you register, you'll be able to view and manage your registration here.`}
        buttonText="Register Now"
        buttonHref="/portal/register"
        illustrationType="NoData"
      />
    );
  }

  if (!currentRegistrationForm.isSubmitted()) {
    return (
      <EmptyState
        title="Pick up where you left off"
        description={`You've started your registration for the ${activeSchoolYear.name} school year, but haven't finished it yet. You can continue where you left off by clicking the button below.`}
        buttonText="Continue Registration"
        buttonHref={`/portal/register`}
        illustrationType="InProgress"
      />
    );
  }

  return (
    <Container size="md">
      <Stack>
        {(registrationForms || []).map((form) => (
          <Paper key={form.id}>
            <Text fw={600} size="xl">
              {form.schoolYear}
            </Text>
            <Text>
              {form.isSubmitted()
                ? `Submitted ${formatRelative(form.submittedAt!, new Date())}`
                : 'Not submitted'}
            </Text>
            <Button
              component="a"
              href={
                form.isSubmitted()
                  ? '/portal/register/confirmation'
                  : '/portal/register'
              }
            >
              {form.isSubmitted()
                ? 'View Registration'
                : 'Continue Registration'}
            </Button>
          </Paper>
        ))}
      </Stack>
    </Container>
  );
}
