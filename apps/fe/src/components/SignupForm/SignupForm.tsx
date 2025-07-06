'use client';

import { useState } from 'react';
import Link from 'next/link';
import { clsx } from 'clsx';
import { TbInfoCircle } from 'react-icons/tb';
import { Alert, Anchor, Grid, Group, Paper, Stack, Text } from '@mantine/core';
import { useForm } from '@mantine/form';
import { Button } from '@/components/Button';
import { DnwTitle } from '@/components/DnwTitle';
import { PrefixSelect } from '@/components/fields/text/PrefixSelect';
import { PasswordInput, TextInput } from '@/components/inputs';
import { SiteHeader } from '@/components/SiteHeader/SiteHeader';
import { getAuthClient } from '@/lib/auth/client';
import classes from './SignupForm.module.css';

export interface SignupFormProps {
  message?: string;
}

export const SignupForm = ({ message: initialMessage }: SignupFormProps) => {
  const [message, setMessage] = useState(initialMessage);
  const [submitted, setSubmitted] = useState(false);
  console.log('SignupForm rendered');

  const form = useForm({
    initialValues: {
      firstName: '',
      lastName: '',
      prefix: '',
      phoneNumber: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    validate: {
      firstName: (value) =>
        value.length === 0 ? 'First name is required' : null,
      lastName: (value) =>
        value.length === 0 ? 'Last name is required' : null,
      email: (value) => {
        console.log('Email validation called with value:', value);
        if (!value || value.length === 0) {
          return 'Email is required';
        }
        // RFC-compliant email regex that allows + and other valid characters
        const emailRegex =
          /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
        const isValid = emailRegex.test(value);
        console.log('Email validation result:', isValid);
        return isValid ? null : 'Invalid email';
      },
      phoneNumber: (value) =>
        value.length === 0 ? 'Phone number is required' : null,
      password: (value) =>
        value.length < 8 || value.length > 32
          ? 'Password must be 8-32 characters long'
          : null,
      confirmPassword: (value, values) =>
        value !== values.password ? 'Passwords do not match' : null,
    },
    validateInputOnBlur: true,
  });

  return (
    <div className={classes.pageContainer}>
      <SiteHeader />
      <div className={classes.wrapper}>
        <Paper className={classes.signupForm}>
          <DnwTitle size="xl" className={classes.title}>
            Register
          </DnwTitle>
          <Text size="lg" className={classes.description}>
            Welcome to Darchei Noam Ways
          </Text>
          {message && (
            <Alert
              variant="filled"
              color={
                message.includes('confirmation link')
                  ? 'green'
                  : 'schoolBusYellow'
              }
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
            onSubmit={(e) => {
              e.preventDefault();
              console.log('Form submit event triggered');
              console.log('Current form values:', form.values);
              form.onSubmit(
                async (values) => {
                  console.log('Form submitted with values:', values);
                  setSubmitted(true);
                  const authClient = await getAuthClient();
                  try {
                    console.log('Calling authClient.signUp...');
                    await authClient.signUp(values.email, values.password, {
                      first_name: values.firstName,
                      last_name: values.lastName,
                      prefix: values.prefix || undefined,
                      phone_number: values.phoneNumber,
                    });
                    console.log('Signup successful!');
                    setMessage(
                      'A confirmation link has been sent to your email.',
                    );
                    // Don't reset form - let user keep their data
                  } catch (error) {
                    console.error('Signup error:', error);
                    // Check for specific error messages
                    const errorMessage =
                      error instanceof Error ? error.message : String(error);
                    if (errorMessage?.includes('already registered')) {
                      setMessage(
                        'This email is already registered. Please login instead.',
                      );
                    } else if (errorMessage?.includes('rate limit')) {
                      setMessage('Too many attempts. Please try again later.');
                    } else {
                      setMessage(
                        errorMessage ||
                          'An error occurred during signup. Please try again.',
                      );
                    }
                    // Do NOT reset form on error
                  }
                },
                (errors) => {
                  console.log('Form validation failed:', errors);
                  console.log(
                    'Form values at validation failure:',
                    form.values,
                  );
                  setSubmitted(true);
                },
              )();
            }}
          >
            <Stack>
              <Grid>
                <Grid.Col span={{ base: 12, sm: 3 }}>
                  <PrefixSelect
                    label="Prefix"
                    placeholder="Select prefix (optional)"
                    value={form.values.prefix || null}
                    onChange={(v) => form.setFieldValue('prefix', v || '')}
                    error={form.isTouched('prefix') && form.errors.prefix}
                    variant="primary"
                    classNames={{
                      input: clsx({
                        [classes.inputError]:
                          form.isTouched('prefix') && form.errors.prefix,
                      }),
                      error: classes.errorText,
                    }}
                  />
                </Grid.Col>
                <Grid.Col span={{ base: 12, sm: 9 }}>
                  <TextInput
                    required
                    label="First Name"
                    placeholder="Ploni"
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
                    variant="primary"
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
                variant="primary"
              />

              <TextInput
                required
                label="Phone Number"
                placeholder="555-123-4567"
                {...form.getInputProps('phoneNumber')}
                classNames={{
                  input: clsx({
                    [classes.inputError]:
                      form.isTouched('phoneNumber') && form.errors.phoneNumber,
                  }),
                  error: classes.errorText,
                  required: classes.required,
                }}
                error={form.isTouched('phoneNumber') && form.errors.phoneNumber}
                variant="primary"
              />

              <TextInput
                required
                label="Email"
                placeholder="ploni.almoni@gmail.com"
                {...form.getInputProps('email')}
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
                variant="primary"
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
                variant="primary"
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
                  form.isTouched('confirmPassword') &&
                  form.errors.confirmPassword
                }
                variant="primary"
              />
            </Stack>

            <Group justify="space-between" mt="xl">
              <Text size="sm">
                Already have an account? &nbsp;
                <Anchor
                  component={Link}
                  href="/login"
                  className={classes.toggle}
                >
                  Login
                </Anchor>
              </Text>
              <Button
                type="submit"
                variant="filled"
                className={classes.primaryButton}
              >
                Register
              </Button>
            </Group>
          </form>
        </Paper>
      </div>
    </div>
  );
};
