import { Field } from 'react-final-form';
import { Stack, TextInput, Title } from '@mantine/core';
import type { FormData } from './ParentRegistrationForm';

export const Phase1ParentInfo = () => (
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
    <Field
      name="email"
      validate={(val) => (!/^\S+@\S+$/.test(val) ? 'Invalid email' : null)}
      render={({ input, meta }) => (
        <TextInput
          required
          label="Email"
          {...input}
          error={meta.touched && meta.error}
        />
      )}
    />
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
