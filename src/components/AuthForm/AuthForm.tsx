'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import classes from './AuthForm.module.scss';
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
import { upperFirst, useToggle } from '@mantine/hooks';
import { getAuthClient } from '@/lib/auth/client';

export interface AuthFormProps {
  message?: string;
}

export const AuthForm = ({ message: initialMessage }: AuthFormProps) => {
  const [type, toggle] = useToggle(['login', 'register']);
  const [message, setMessage] = useState(initialMessage);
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
  });

  return (
    <div className={classes.wrapper}>
      <Paper className={classes.authForm}>
        <Title size="xl" className={classes.title}>
          {upperFirst(type)}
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
            if (type === 'login') {
              try {
                await authClient.signIn(values.email, values.password);
                const isAdmin = await authClient.isAdmin();
                router.push(isAdmin ? '/portal/admin' : '/portal');
              } catch (error) {
                console.error(error);
                setMessage('Invalid email or password');
              }
            } else {
              try {
                await authClient.signUp(values.email, values.password);
                setMessage('A confirmation link has been sent to your email.');
              } catch (error) {
                console.error(error);
                router.push('/error');
              }
            }
          })}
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
          </Stack>

          <Group justify="space-between" mt="xl">
            <Text size="sm">
              {type === 'register'
                ? 'Already have an account?'
                : "Don't have an account?"}
              &nbsp;
              <Anchor
                component="button"
                type="button"
                onClick={() => toggle()}
                className={classes.toggle}
              >
                {type === 'register' ? 'Login' : 'Register'}
              </Anchor>
            </Text>
            <Button type="submit" radius="lg" className={classes.primaryButton}>
              {upperFirst(type)}
            </Button>
          </Group>
        </form>
      </Paper>
    </div>
  );
};
