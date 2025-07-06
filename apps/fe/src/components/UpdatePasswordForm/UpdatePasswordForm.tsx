'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TbCheck, TbInfoCircle } from 'react-icons/tb';
import { Alert, Paper, Stack, Text } from '@mantine/core';
import { useForm } from '@mantine/form';
import { Button } from '@/components/Button';
import { DnwTitle } from '@/components/DnwTitle';
import { PasswordInput } from '@/components/inputs';
import { SiteHeader } from '@/components/SiteHeader/SiteHeader';
import { getAuthClient } from '@/lib/auth/client';
import classes from './UpdatePasswordForm.module.css';

export const UpdatePasswordForm = () => {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const form = useForm({
    initialValues: {
      password: '',
      confirmPassword: '',
    },
    validate: {
      password: (value) =>
        value.length < 8 || value.length > 32
          ? 'Password must be 8-32 characters long'
          : null,
      confirmPassword: (value, values) =>
        value !== values.password ? 'Passwords do not match' : null,
    },
    validateInputOnBlur: true,
  });

  const handleSubmit = async (values: { password: string }) => {
    setIsLoading(true);
    setError(null);
    setMessage(null);

    try {
      const authClient = await getAuthClient();
      await authClient.updatePassword(values.password);
      setMessage('Password updated successfully! Redirecting to login...');
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(errorMessage || 'Failed to update password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={classes.pageContainer}>
      <SiteHeader />
      <div className={classes.wrapper}>
        <Paper className={classes.updatePasswordForm}>
          <DnwTitle size="xl" className={classes.title}>
            Update Password
          </DnwTitle>
          <Text size="lg" className={classes.description}>
            Enter your new password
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

          <form
            onSubmit={form.onSubmit(
              async (values) => {
                setSubmitted(true);
                await handleSubmit(values);
              },
              () => setSubmitted(true),
            )}
          >
            <Stack>
              <PasswordInput
                required
                label="New Password"
                placeholder="Enter new password"
                {...form.getInputProps('password')}
                variant="primary"
                classNames={{
                  error: classes.errorText,
                  required: classes.required,
                }}
                error={
                  (form.isTouched('password') || submitted) &&
                  form.errors.password
                }
              />

              <PasswordInput
                required
                label="Confirm Password"
                placeholder="Confirm new password"
                {...form.getInputProps('confirmPassword')}
                variant="primary"
                classNames={{
                  error: classes.errorText,
                  required: classes.required,
                }}
                error={
                  (form.isTouched('confirmPassword') || submitted) &&
                  form.errors.confirmPassword
                }
              />

              <Button
                type="submit"
                variant="filled"
                className={classes.primaryButton}
                fullWidth
                loading={isLoading}
                mt="lg"
              >
                Update Password
              </Button>
            </Stack>
          </form>
        </Paper>
      </div>
    </div>
  );
};
