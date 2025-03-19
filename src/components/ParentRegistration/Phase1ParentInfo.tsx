import { Field } from 'react-final-form';
import { Stack, Text, TextInput, Title } from '@mantine/core';
import type { FormData } from './ParentRegistrationForm';

interface Phase1ParentInfoProps {
  email: string;
}

export const Phase1ParentInfo = ({ email }: Phase1ParentInfoProps) => (
  <Stack>
    <Title order={2}>Parent Information</Title>
    <Field
      name="firstName"
      validate={(val) => (!val ? 'Required' : null)}
      render={({ input, meta }) => (
        <TextInput
          required
          label="First Name"
          {...input}
          error={meta.touched && meta.error}
        />
      )}
    />
    <Field
      name="lastName"
      validate={(val) => (!val ? 'Required' : null)}
      render={({ input, meta }) => (
        <TextInput
          required
          label="Last Name"
          {...input}
          error={meta.touched && meta.error}
        />
      )}
    />
    <Stack gap={2}>
      <Text size="sm" c="dimmed">
        Email
      </Text>
      <Text>{email}</Text>
    </Stack>
    <Field
      name="phone"
      validate={(val) => (!val ? 'Required' : null)}
      render={({ input, meta }) => (
        <TextInput
          required
          label="Phone"
          {...input}
          error={meta.touched && meta.error}
        />
      )}
    />
    <Field
      name="address"
      validate={(val) => (!val ? 'Required' : null)}
      render={({ input, meta }) => (
        <TextInput
          required
          label="Address"
          {...input}
          error={meta.touched && meta.error}
        />
      )}
    />
  </Stack>
);
