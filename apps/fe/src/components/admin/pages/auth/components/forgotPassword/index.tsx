/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import {
  useForgotPassword,
  useLink,
  useRouterContext,
  useRouterType,
  useTranslate,
  type ForgotPasswordFormTypes,
  type ForgotPasswordPageProps,
} from '@refinedev/core';
import {
  Anchor,
  Box,
  Button,
  Card,
  Group,
  Space,
  Text,
  TextInput,
  type BoxProps,
  type CardProps,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { DnwTitle } from '@/components/DnwTitle';
import type { FormPropsType } from '../..';
import {
  cardStyles,
  layoutStyles,
  pageTitleStyles,
  titleStyles,
} from '../styles';

type ResetPassworProps = ForgotPasswordPageProps<
  BoxProps,
  CardProps,
  FormPropsType<ForgotPasswordFormTypes>
>;

/**
 * The forgotPassword type is a page that allows users to reset their passwords. You can use this page to reset your password.
 * @see {@link https://refine.dev/docs/api-reference/mantine/components/mantine-auth-page/#forgot-password} for more details.
 */
export const ForgotPasswordPage: React.FC<ResetPassworProps> = ({
  loginLink,
  contentProps,
  wrapperProps,
  renderContent,
  formProps,
  title,
  mutationVariables,
}) => {
  const { onSubmit: onSubmitProp, ...useFormProps } = formProps || {};
  const translate = useTranslate();
  const routerType = useRouterType();
  const Link = useLink();
  const { Link: LegacyLink } = useRouterContext();

  const ActiveLink = routerType === 'legacy' ? LegacyLink : Link;

  const [submitted, setSubmitted] = useState(false);
  const form = useForm({
    initialValues: {
      email: '',
    },
    validate: {
      email: (value) =>
        /^\S+@\S+$/.test(value ?? '')
          ? null
          : translate(
              'pages.forgotPassword.errors.validEmail',
              'Invalid email address',
            ),
    },
    validateInputOnBlur: true,
    ...useFormProps,
  });
  const { getInputProps, onSubmit } = form;

  const { mutate: forgotPassword, isLoading } =
    useForgotPassword<ForgotPasswordFormTypes>();

  const PageTitle =
    title === false ? null : <div style={pageTitleStyles}>{title}</div>;

  const CardContent = (
    <Card style={cardStyles} {...(contentProps ?? {})}>
      <DnwTitle style={titleStyles} c="brand.8">
        {translate('pages.forgotPassword.title', 'Forgot your password?')}
      </DnwTitle>
      <Space h="lg" />
      <form
        onSubmit={onSubmit(
          (values: any) => {
            setSubmitted(true);
            if (onSubmitProp) {
              return onSubmitProp(values);
            }
            return forgotPassword({ ...mutationVariables, ...values });
          },
          () => setSubmitted(true),
        )}
      >
        <TextInput
          name="email"
          label={translate('pages.forgotPassword.fields.email', 'Email')}
          placeholder={translate('pages.forgotPassword.fields.email', 'Email')}
          {...getInputProps('email')}
          error={(submitted || form.isTouched('email')) && form.errors.email}
        />

        {loginLink ?? (
          <Group mt="md" justify={loginLink ? 'left' : 'right'}>
            <Text size="xs">
              {translate(
                'pages.forgotPassword.buttons.haveAccount',
                translate(
                  'pages.login.forgotPassword.haveAccount',
                  'Have an account? ',
                ),
              )}{' '}
              <Anchor component={ActiveLink as any} to="/login" weight={700}>
                {translate('pages.forgotPassword.signin', 'Sign in')}
              </Anchor>
            </Text>
          </Group>
        )}
        <Button mt="lg" fullWidth size="md" type="submit" loading={isLoading}>
          {translate(
            'pages.forgotPassword.buttons.submit',
            'Send reset instructions',
          )}
        </Button>
      </form>
    </Card>
  );

  return (
    <Box style={layoutStyles} {...(wrapperProps ?? {})}>
      {renderContent ? (
        renderContent(CardContent, PageTitle)
      ) : (
        <>
          {PageTitle}
          {CardContent}
        </>
      )}
    </Box>
  );
};
