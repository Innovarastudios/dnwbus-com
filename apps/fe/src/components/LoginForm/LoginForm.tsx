'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { clsx } from 'clsx';
import { TbInfoCircle } from 'react-icons/tb';
import { Alert, Anchor, Group, Paper, Stack, Text } from '@mantine/core';
import { useForm } from '@mantine/form';
import { Button } from '@/components/Button';
import { DnwTitle } from '@/components/DnwTitle';
import { PasswordInput, TextInput } from '@/components/inputs';
import { SiteHeader } from '@/components/SiteHeader/SiteHeader';
import { getAuthClient } from '@/lib/auth/client';
import classes from './LoginForm.module.css';

export interface LoginFormProps {
  message?: string;
}

export const LoginForm = ({ message: initialMessage }: LoginFormProps) => {
  const [message, setMessage] = useState(initialMessage);
  const [submitted, setSubmitted] = useState(false);
  const router = useRouter();

  const form = useForm({
    initialValues: {
      email: '',
      password: '',
    },
    validate: {
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Invalid email'),
      password: (value) =>
        value.length < 8 || value.length > 32
          ? 'Password must be 8-32 characters long'
          : null,
    },
    validateInputOnBlur: true,
  });

  return (
    <div className={classes.pageContainer}>
      <SiteHeader />
      <div className={classes.wrapper}>
        <Paper className={classes.loginForm}>
          <DnwTitle size="xl" className={classes.title}>
            Login
          </DnwTitle>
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
            onSubmit={form.onSubmit(
              async (values) => {
                setSubmitted(true);
                const authClient = await getAuthClient();
                try {
                  await authClient.signIn(values.email, values.password);
                  // Always redirect to /portal first to test
                  router.push('/portal');
                } catch {
                  // Don't log error to avoid serialization issues in RSC
                  setMessage('Invalid email or password');
                }
              },
              () => setSubmitted(true),
            )}
          >
            <Stack>
              <TextInput
                required
                label="Email"
                placeholder="Enter email"
                {...form.getInputProps('email')}
                variant="primary"
                type="email"
                classNames={{
                  input: clsx({
                    [classes.inputError]:
                      (form.isTouched('email') || submitted) &&
                      form.errors.email,
                  }),
                  error: classes.errorText,
                  required: classes.required,
                }}
                error={
                  (form.isTouched('email') || submitted) && form.errors.email
                }
              />

              <PasswordInput
                required
                label="Password"
                placeholder="Enter password"
                {...form.getInputProps('password')}
                variant="primary"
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
              />
            </Stack>

            <Stack mt="xl">
              <Group justify="space-between">
                <Text size="sm">
                  Don&apos;t have an account? &nbsp;
                  <Anchor
                    component={Link}
                    href="/signup"
                    className={classes.toggle}
                  >
                    Register
                  </Anchor>
                </Text>
                <Text size="sm">
                  <Anchor
                    component={Link}
                    href="/forgot-password"
                    className={classes.toggle}
                  >
                    Forgot password?
                  </Anchor>
                </Text>
              </Group>
              <Button
                type="submit"
                variant="filled"
                className={classes.primaryButton}
                fullWidth
              >
                Login
              </Button>
            </Stack>
          </form>
        </Paper>
      </div>
    </div>
  );
};
