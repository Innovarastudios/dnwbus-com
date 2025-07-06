'use client';

import { useState } from 'react';
import Link from 'next/link';
import { TbCheck, TbInfoCircle } from 'react-icons/tb';
import { Alert, Anchor, Group, Paper, Stack, Tabs, Text } from '@mantine/core';
import { useForm } from '@mantine/form';
import { Button } from '@/components/Button';
import { DnwTitle } from '@/components/DnwTitle';
import { TextInput } from '@/components/inputs';
import { SiteHeader } from '@/components/SiteHeader/SiteHeader';
import { getAuthClient } from '@/lib/auth/client';
import { getOrCreateClient } from '@/lib/supabase/client';
import classes from './ForgotPasswordForm.module.css';

export const ForgotPasswordForm = () => {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm({
    initialValues: {
      email: '',
    },
    validate: {
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Invalid email'),
    },
    validateInputOnBlur: true,
  });

  const handlePasswordReset = async (email: string) => {
    setIsLoading(true);
    setError(null);
    setMessage(null);

    try {
      const authClient = await getAuthClient();
      await authClient.forgotPassword(email);
      setMessage('Password reset instructions have been sent to your email.');
      form.reset();
    } catch (err) {
      console.error('Password reset error:', err);

      // If we get a hook error, show a helpful message
      const errorMessage = err instanceof Error ? err.message : String(err);
      if (errorMessage?.includes('hook') || errorMessage?.includes('Hook')) {
        setError(
          'Password reset is temporarily unavailable due to a configuration issue. ' +
            'Please contact support at office@dnwbus.com for assistance.',
        );
      } else {
        setError(errorMessage || 'Failed to send password reset email');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleMagicLink = async (email: string) => {
    setIsLoading(true);
    setError(null);
    setMessage(null);

    try {
      const supabase = getOrCreateClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/portal`,
          shouldCreateUser: false, // Don't create new users via magic link
        },
      });

      if (error) throw error;

      setMessage(
        'A magic link has been sent to your email. Click the link to log in.',
      );
      form.reset();
    } catch (err) {
      console.error('Magic link error:', err);
      // Provide more helpful error messages
      const errorMessage = err instanceof Error ? err.message : String(err);
      if (errorMessage?.includes('hook')) {
        setError(
          'Magic link feature is currently unavailable. Please use password reset instead.',
        );
      } else if (errorMessage?.includes('not authorized')) {
        setError('This email is not registered. Please sign up first.');
      } else {
        setError(errorMessage || 'Failed to send magic link');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={classes.pageContainer}>
      <SiteHeader />
      <div className={classes.wrapper}>
        <Paper className={classes.forgotPasswordForm}>
          <DnwTitle size="xl" className={classes.title}>
            Account Access
          </DnwTitle>
          <Text size="lg" className={classes.description}>
            Choose how you want to access your account
          </Text>

          {message && (
            <Alert
              variant="filled"
              color="green"
              classNames={{
                root: classes.messageRoot,
                message: classes.messageBody,
              }}
              icon={<TbCheck />}
            >
              {message}
            </Alert>
          )}

          {error && (
            <Alert
              variant="filled"
              color="red"
              classNames={{
                root: classes.messageRoot,
                message: classes.messageBody,
              }}
              icon={<TbInfoCircle />}
            >
              {error}
            </Alert>
          )}

          <Tabs defaultValue="reset-password" className={classes.tabs}>
            <Tabs.List>
              <Tabs.Tab value="magic-link">Magic Link (No Password)</Tabs.Tab>
              <Tabs.Tab value="reset-password">Reset Password</Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="magic-link" pt="xl">
              <form
                onSubmit={form.onSubmit(
                  async (values) => {
                    setSubmitted(true);
                    await handleMagicLink(values.email);
                  },
                  () => setSubmitted(true),
                )}
              >
                <Stack>
                  <Text size="sm" c="dimmed">
                    We&apos;ll send you a magic link to log in without a
                    password.
                  </Text>
                  <TextInput
                    required
                    label="Email"
                    placeholder="Enter your email"
                    {...form.getInputProps('email')}
                    variant="primary"
                    type="email"
                    classNames={{
                      error: classes.errorText,
                      required: classes.required,
                    }}
                    error={
                      (form.isTouched('email') || submitted) &&
                      form.errors.email
                    }
                  />
                  <Button
                    type="submit"
                    variant="filled"
                    className={classes.primaryButton}
                    fullWidth
                    loading={isLoading}
                  >
                    Send Magic Link
                  </Button>
                </Stack>
              </form>
            </Tabs.Panel>

            <Tabs.Panel value="reset-password" pt="xl">
              <form
                onSubmit={form.onSubmit(
                  async (values) => {
                    setSubmitted(true);
                    await handlePasswordReset(values.email);
                  },
                  () => setSubmitted(true),
                )}
              >
                <Stack>
                  <Text size="sm" c="dimmed">
                    We&apos;ll send you instructions to reset your password.
                  </Text>
                  <TextInput
                    required
                    label="Email"
                    placeholder="Enter your email"
                    {...form.getInputProps('email')}
                    variant="primary"
                    type="email"
                    classNames={{
                      error: classes.errorText,
                      required: classes.required,
                    }}
                    error={
                      (form.isTouched('email') || submitted) &&
                      form.errors.email
                    }
                  />
                  <Button
                    type="submit"
                    variant="filled"
                    className={classes.primaryButton}
                    fullWidth
                    loading={isLoading}
                  >
                    Send Reset Instructions
                  </Button>
                </Stack>
              </form>
            </Tabs.Panel>
          </Tabs>

          <Group justify="center" mt="xl">
            <Text size="sm">
              Remember your password? &nbsp;
              <Anchor component={Link} href="/login" className={classes.toggle}>
                Back to login
              </Anchor>
            </Text>
          </Group>
        </Paper>
      </div>
    </div>
  );
};
