'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import classes from './SignupForm.module.scss';
import { clsx } from 'clsx';
import { TbInfoCircle } from 'react-icons/tb';
import {
  Alert,
  Anchor,
  Button,
  Grid,
  Group,
  Paper,
  PasswordInput,
  Select,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { getAuthClient } from '@/lib/auth/client';

export interface SignupFormProps {
  message?: string;
}

export const SignupForm = ({ message: initialMessage }: SignupFormProps) => {
  const [message, setMessage] = useState(initialMessage);
  const router = useRouter();

  const form = useForm({
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      prefix: '',
    },
    validate: {
      firstName: (value) =>
        value.length === 0 ? 'First name is required' : null,
      lastName: (value) =>
        value.length === 0 ? 'Last name is required' : null,
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Invalid email'),
      password: (value) =>
        value.length < 8 || value.length > 32
          ? 'Password must be 8-32 characters long'
          : null,
      confirmPassword: (value, values) =>
        value !== values.password ? 'Passwords do not match' : null,
    },
  });

  return (
    <div className={classes.wrapper}>
      <Paper className={classes.signupForm}>
        <Title size="xl" className={classes.title}>
          Register
        </Title>
        <Text size="lg" className={classes.description}>
          Welcome to Darchei Noam Ways
        </Text>
        {message && (
          <Alert
            variant="filled"
            color="schoolBusYellow"
            classNames={{
              root: classes.messageRoot,
              message: classes.messageBody,
            }}
            icon={<TbInfoCircle />}
          >
            {message}
          </Alert>
        )}
        <form
          onSubmit={form.onSubmit(async (values) => {
            const authClient = await getAuthClient();
            try {
              await authClient.signUp(values.email, values.password);
              setMessage('A confirmation link has been sent to your email.');
            } catch (error) {
              console.error(error);
              router.push('/error');
            }
          })}
        >
          <Stack>
            <Grid>
              <Grid.Col span={{ base: 12, sm: 3 }}>
                <Select
                  label="Prefix"
                  placeholder="Select prefix (optional)"
                  data={['', 'Mr.', 'Mrs.', 'Miss', 'Dr.', 'Rabbi']}
                  {...form.getInputProps('prefix')}
                  classNames={{
                    input: clsx({
                      [classes.inputError]:
                        form.isTouched('prefix') && form.errors.prefix,
                    }),
                    error: classes.errorText,
                  }}
                  error={form.isTouched('prefix') && form.errors.prefix}
                  radius="md"
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 9 }}>
                <TextInput
                  required
                  label="First Name"
                  placeholder="Jane"
                  {...form.getInputProps('firstName')}
                  classNames={{
                    input: clsx({
                      [classes.inputError]:
                        form.isTouched('firstName') && form.errors.firstName,
                    }),
                    error: classes.errorText,
                    required: classes.required,
                  }}
                  error={form.isTouched('firstName') && form.errors.firstName}
                  radius="md"
                />
              </Grid.Col>
            </Grid>

            <TextInput
              required
              label="Last Name"
              placeholder="Almoni"
              {...form.getInputProps('lastName')}
              classNames={{
                input: clsx({
                  [classes.inputError]:
                    form.isTouched('lastName') && form.errors.lastName,
                }),
                error: classes.errorText,
                required: classes.required,
              }}
              error={form.isTouched('lastName') && form.errors.lastName}
              radius="md"
            />

            <TextInput
              required
              label="Email"
              placeholder="ploni.almoni@gmail.com"
              {...form.getInputProps('email')}
              classNames={{
                input: clsx({
                  [classes.inputError]:
                    form.isTouched('email') && form.errors.email,
                }),
                error: classes.errorText,
                required: classes.required,
              }}
              error={form.isTouched('email') && form.errors.email}
              radius="md"
            />

            <PasswordInput
              required
              label="Password"
              placeholder="Your password"
              {...form.getInputProps('password')}
              classNames={{
                input: clsx({
                  [classes.inputError]:
                    form.isTouched('password') && form.errors.password,
                }),
                innerInput: clsx({
                  [classes.inputError]:
                    form.isTouched('password') && form.errors.password,
                }),
                error: classes.errorText,
                required: classes.required,
              }}
              error={form.isTouched('password') && form.errors.password}
              radius="md"
            />
            <PasswordInput
              required
              label="Confirm Password"
              placeholder="Confirm your password"
              {...form.getInputProps('confirmPassword')}
              classNames={{
                input: clsx({
                  [classes.inputError]:
                    form.isTouched('confirmPassword') &&
                    form.errors.confirmPassword,
                }),
                innerInput: clsx({
                  [classes.inputError]:
                    form.isTouched('confirmPassword') &&
                    form.errors.confirmPassword,
                }),
                error: classes.errorText,
                required: classes.required,
              }}
              error={
                form.isTouched('confirmPassword') && form.errors.confirmPassword
              }
              radius="md"
            />
          </Stack>

          <Group justify="space-between" mt="xl">
            <Text size="sm">
              Already have an account? &nbsp;
              <Anchor component={Link} href="/login" className={classes.toggle}>
                Login
              </Anchor>
            </Text>
            <Button type="submit" radius="lg" className={classes.primaryButton}>
              Register
            </Button>
          </Group>
        </form>
      </Paper>
    </div>
  );
};
