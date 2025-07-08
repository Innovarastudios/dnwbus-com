import { formatRelative } from 'date-fns';
import { Button, Container, Paper, Stack, Text } from '@mantine/core';
import {
  EmptyState,
  IllustrationType,
} from '@/components/EmptyState/EmptyState';
import { checkAuth } from '@/lib/auth/utils';
import { SupabaseRegistrationFormPersistenceService } from '@/lib/registration/infra/supabase';
import { RegistrationFormRepository } from '@/lib/registration/registration';
import { clientFromServerContext } from '@/lib/supabase/server';

const currentYear = new Date().getFullYear();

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
        illustrationType={IllustrationType.NoData}
      />
    );
  }

  const registrationForms =
    await registrationFormRepository.getRegistrationFormsByUserId(user.id);

  const currentRegistrationForm = (registrationForms || []).find(
    (form) => form.schoolYear === currentYear,
  );

  if (!currentRegistrationForm) {
    return (
      <EmptyState
        title="Let's get you registered"
        description="You haven't registered yet for the 2025-2026 school year. Once you register, you'll be able to view and manage your registration here."
        buttonText="Register Now"
        buttonHref="/portal/register"
        illustrationType={IllustrationType.NoData}
      />
    );
  }

  if (!currentRegistrationForm.isSubmitted()) {
    return (
      <EmptyState
        title="Pick up where you left off"
        description="You've started your registration for the 2025-2026 school year, but haven't finished it yet. You can continue where you left off by clicking the button below."
        buttonText="Continue Registration"
        buttonHref={`/portal/register`}
        illustrationType={IllustrationType.InProgress}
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
