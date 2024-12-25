'use client';

import { useState } from 'react';
import classes from './AuthForm.module.scss';
import { clsx } from 'clsx';
import { Field, Form } from 'react-final-form';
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
import { upperFirst, useToggle } from '@mantine/hooks';

export interface AuthFormProps {
  onSignInAction: (data: FormData) => Promise<void>;
  onSignUpAction: (data: FormData) => Promise<void>;
  message?: string;
}

export const AuthForm = ({
  onSignInAction,
  onSignUpAction,
  message: initialMessage,
}: AuthFormProps) => {
  const [type, toggle] = useToggle(['login', 'register']);
  const [message, setMessage] = useState(initialMessage);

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
        <Form
          onSubmit={
            type === 'login'
              ? async (data: FormData) => {
                  try {
                    await onSignInAction(data);
                  } catch (error) {
                    setMessage((error as Error).message);
                  }
                }
              : async (data: FormData) => {
                  await onSignUpAction(data);
                  setMessage(
                    'A confirmation link has been sent to your email.',
                  );
                }
          }
          render={({ handleSubmit }) => (
            <form onSubmit={handleSubmit}>
              <Stack>
                <Field
                  name="email"
                  initialValue={''}
                  validate={(val) =>
                    /^\S+@\S+$/.test(val) ? null : 'Invalid email'
                  }
                  render={({ input, meta }) => (
                    <TextInput
                      required
                      label="Email"
                      placeholder="ploni.almoni@gmail.com"
                      {...input}
                      classNames={{
                        input: clsx({
                          [classes.inputError]: meta.touched && meta.error,
                        }),
                        error: classes.errorText,
                        required: classes.required,
                      }}
                      error={meta.touched && meta.error}
                      radius="md"
                    />
                  )}
                />

                <Field
                  name="password"
                  initialValue={''}
                  validate={(val) =>
                    val.length < 8 || val.length > 32
                      ? 'Password must be 8-32 characters long'
                      : null
                  }
                  render={({ input, meta }) => (
                    <PasswordInput
                      required
                      label="Password"
                      placeholder="Your password"
                      {...input}
                      classNames={{
                        input: clsx({
                          [classes.inputError]: meta.touched && meta.error,
                        }),
                        innerInput: clsx({
                          [classes.inputError]: meta.touched && meta.error,
                        }),
                        error: classes.errorText,
                        required: classes.required,
                      }}
                      error={meta.touched && meta.error}
                      radius="md"
                    />
                  )}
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
                <Button
                  type="submit"
                  radius="lg"
                  className={classes.primaryButton}
                >
                  {upperFirst(type)}
                </Button>
              </Group>
            </form>
          )}
        />
      </Paper>
    </div>
  );
};
