'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import classes from './LoginForm.module.scss';
import { clsx } from 'clsx';
import { TbInfoCircle } from 'react-icons/tb';
import {
  Alert,
  Anchor,
  Button,
  Group,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { getAuthClient } from '@/lib/auth/client';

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
    <div className={classes.wrapper}>
      <Paper className={classes.loginForm}>
        <Title size="xl" className={classes.title}>
          Login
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
          onSubmit={form.onSubmit(
            async (values) => {
              setSubmitted(true);
              const authClient = await getAuthClient();
              try {
                await authClient.signIn(values.email, values.password);
                const isAdmin = await authClient.isAdmin();
                router.push(isAdmin ? '/portal/admin' : '/portal');
              } catch (error) {
                console.error(error);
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
              placeholder="ploni.almoni@gmail.com"
              {...form.getInputProps('email')}
              classNames={{
                input: clsx({
                  [classes.inputError]:
                    (form.isTouched('email') || submitted) && form.errors.email,
                }),
                error: classes.errorText,
                required: classes.required,
              }}
              error={
                (form.isTouched('email') || submitted) && form.errors.email
              }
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
          </Stack>

          <Group justify="space-between" mt="xl">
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
            <Button type="submit" radius="lg" className={classes.primaryButton}>
              Login
            </Button>
          </Group>
        </form>
      </Paper>
    </div>
  );
};
