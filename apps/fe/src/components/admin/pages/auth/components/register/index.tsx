/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import {
  useActiveAuthProvider,
  useLink,
  useRegister,
  useRouterContext,
  useRouterType,
  useTranslate,
  type RegisterFormTypes,
  type RegisterPageProps,
} from '@refinedev/core';
import {
  Anchor,
  Box,
  Button,
  Card,
  Divider,
  Group,
  PasswordInput,
  Space,
  Stack,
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

type RegisterProps = RegisterPageProps<
  BoxProps,
  CardProps,
  FormPropsType<RegisterFormTypes>
>;

/**
 * The register page will be used to register new users. You can use the following props for the <AuthPage> component when the type is "register".
 * @see {@link https://refine.dev/docs/api-reference/mantine/components/mantine-auth-page/#register} for more details.
 */
export const RegisterPage: React.FC<RegisterProps> = ({
  loginLink,
  contentProps,
  wrapperProps,
  renderContent,
  formProps,
  providers,
  title,
  hideForm,
  mutationVariables,
}) => {
  const { onSubmit: onSubmitProp, ...useFormProps } = formProps || {};
  const translate = useTranslate();
  const [submitted, setSubmitted] = useState(false);
  const routerType = useRouterType();
  const Link = useLink();
  const { Link: LegacyLink } = useRouterContext();

  const ActiveLink = routerType === 'legacy' ? LegacyLink : Link;

  const form = useForm({
    initialValues: {
      email: '',
      password: '',
    },
    validate: {
      email: (value: any) =>
        /^\S+@\S+$/.test(value)
          ? null
          : translate(
              'pages.register.errors.validEmail',
              'Invalid email address',
            ),
      password: (value: any) => value === '',
    },
    validateInputOnBlur: true,
    ...useFormProps,
  });
  const { onSubmit, getInputProps } = form;

  const authProvider = useActiveAuthProvider();
  const { mutate: register, isLoading } = useRegister<RegisterFormTypes>({
    v3LegacyAuthProviderCompatible: Boolean(authProvider?.isLegacy),
  });

  const PageTitle =
    title === false ? null : <div style={pageTitleStyles}>{title}</div>;

  const renderProviders = () => {
    if (providers && providers.length > 0) {
      return (
        <>
          <Stack gap={8}>
            {providers.map((provider) => {
              return (
                <Button
                  key={provider.name}
                  variant="default"
                  fullWidth
                  leftSection={provider.icon}
                  onClick={() =>
                    register({
                      ...mutationVariables,
                      providerName: provider.name,
                    })
                  }
                >
                  {provider.label}
                </Button>
              );
            })}
          </Stack>
          {!hideForm && (
            <Divider
              my="md"
              labelPosition="center"
              label={translate(
                'pages.register.divider',
                translate('pages.login.divider', 'or'),
              )}
            />
          )}
        </>
      );
    }
    return null;
  };

  const CardContent = (
    <Card style={cardStyles} {...(contentProps ?? {})}>
      <DnwTitle style={titleStyles} c="brand.8">
        {translate('pages.register.title', 'Sign up for your account')}
      </DnwTitle>
      <Space h="sm" />
      <Space h="lg" />
      {renderProviders()}
      {!hideForm && (
        <form
          onSubmit={onSubmit(
            (values: any) => {
              setSubmitted(true);
              if (onSubmitProp) {
                return onSubmitProp(values);
              }
              return register({ ...mutationVariables, ...values });
            },
            () => setSubmitted(true),
          )}
        >
          <TextInput
            name="email"
            label={translate('pages.register.fields.email', 'Email')}
            placeholder={translate('pages.register.fields.email', 'Email')}
            {...getInputProps('email')}
            error={(submitted || form.isTouched('email')) && form.errors.email}
          />
          <PasswordInput
            mt="md"
            name="password"
            label={translate('pages.register.fields.password', 'Password')}
            placeholder="●●●●●●●●"
            {...getInputProps('password')}
          />
          <Button mt="md" fullWidth size="md" type="submit" loading={isLoading}>
            {translate('pages.register.buttons.submit', 'Sign up')}
          </Button>
        </form>
      )}
      {loginLink ?? (
        <Group mt="md" justify="center">
          <Text size="xs">
            {translate(
              'pages.register.buttons.haveAccount',
              'Have an account?',
            )}{' '}
            <Anchor component={ActiveLink as any} to="/login" weight={700}>
              {translate('pages.register.signin', 'Sign in')}
            </Anchor>
          </Text>
        </Group>
      )}
    </Card>
  );

  return (
    <Box
      style={{
        ...layoutStyles,
        justifyContent: hideForm ? 'flex-start' : layoutStyles.justifyContent,
        paddingTop: hideForm ? '15dvh' : layoutStyles.padding,
      }}
      {...(wrapperProps ?? {})}
    >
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
