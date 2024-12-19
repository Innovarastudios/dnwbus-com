/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import {
  useActiveAuthProvider,
  useLink,
  useLogin,
  useRouterContext,
  useRouterType,
  useTranslate,
  type LoginFormTypes,
  type LoginPageProps,
} from '@refinedev/core';
import {
  Anchor,
  Box,
  Button,
  Card,
  Checkbox,
  Divider,
  Flex,
  PasswordInput,
  Space,
  Stack,
  Text,
  TextInput,
  Title,
  type BoxProps,
  type CardProps,
} from '@mantine/core';
import { ThemedTitleV2 } from '@/components/admin';
import { FormContext } from '@/contexts';
import type { FormPropsType } from '../..';
import {
  cardStyles,
  layoutStyles,
  pageTitleStyles,
  titleStyles,
} from '../styles';

type LoginProps = LoginPageProps<BoxProps, CardProps, FormPropsType>;

/**
 * **refine** has a default login page form which is served on `/login` route when the `authProvider` configuration is provided.
 * @see {@link https://refine.dev/docs/api-reference/mantine/components/mantine-auth-page/#login} for more details.
 */
export const LoginPage: React.FC<LoginProps> = ({
  providers,
  registerLink,
  forgotPasswordLink,
  rememberMe,
  contentProps,
  wrapperProps,
  renderContent,
  formProps,
  title,
  hideForm,
  mutationVariables,
}) => {
  const { useForm, FormProvider } = FormContext;
  const { onSubmit: onSubmitProp, ...useFormProps } = formProps || {};
  const translate = useTranslate();
  const routerType = useRouterType();
  const Link = useLink();
  const { Link: LegacyLink } = useRouterContext();

  const ActiveLink = routerType === 'legacy' ? LegacyLink : Link;

  const form = useForm({
    initialValues: {
      email: '',
      password: '',
      remember: false,
    },
    validate: {
      email: (value: any) =>
        /^\S+@\S+$/.test(value)
          ? null
          : translate('pages.login.errors.validEmail', 'Invalid email address'),
      password: (value: any) => value === '',
    },
    ...useFormProps,
  });
  const { onSubmit, getInputProps } = form;

  const authProvider = useActiveAuthProvider();
  const { mutate: login, isLoading } = useLogin<LoginFormTypes>({
    v3LegacyAuthProviderCompatible: Boolean(authProvider?.isLegacy),
  });

  const PageTitle =
    title === false ? null : (
      <div style={pageTitleStyles}>
        {title ?? <ThemedTitleV2 collapsed={false} />}
      </div>
    );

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
                    login({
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
              label={translate('pages.login.divider', 'or')}
            />
          )}
        </>
      );
    }
    return null;
  };

  const CardContent = (
    <Card style={cardStyles} {...(contentProps ?? {})}>
      <Title style={titleStyles} c="brand.8">
        {translate('pages.login.title', 'Sign in to your account')}
      </Title>
      <Space h="sm" />
      <Space h="lg" />
      {renderProviders()}
      {!hideForm && (
        <FormProvider form={form}>
          <form
            onSubmit={onSubmit((values: any) => {
              if (onSubmitProp) {
                return onSubmitProp(values);
              }
              return login({ ...mutationVariables, ...values });
            })}
          >
            <TextInput
              name="email"
              label={translate('pages.login.fields.email', 'Email')}
              placeholder={translate('pages.login.fields.email', 'Email')}
              {...getInputProps('email')}
            />
            <PasswordInput
              name="password"
              autoComplete="current-password"
              mt="md"
              label={translate('pages.login.fields.password', 'Password')}
              placeholder="●●●●●●●●"
              {...getInputProps('password')}
            />
            <Flex mt="md" align="center" justify="space-between">
              {rememberMe ?? (
                <Checkbox
                  label={translate(
                    'pages.login.buttons.rememberMe',
                    'Remember me',
                  )}
                  size="xs"
                  {...getInputProps('remember', {
                    type: 'checkbox',
                  })}
                />
              )}
              {forgotPasswordLink ?? (
                <Anchor
                  component={ActiveLink as any}
                  to="/forgot-password"
                  size="xs"
                >
                  {translate(
                    'pages.login.buttons.forgotPassword',
                    'Forgot password?',
                  )}
                </Anchor>
              )}
            </Flex>
            <Button
              mt="md"
              fullWidth
              size="md"
              type="submit"
              loading={isLoading}
            >
              {translate('pages.login.signin', 'Sign in')}
            </Button>
          </form>
        </FormProvider>
      )}
      {registerLink ?? (
        <Text mt="md" size="xs" ta="center">
          {translate('pages.login.buttons.noAccount', 'Don’t have an account?')}{' '}
          <Anchor component={ActiveLink as any} to="/register" weight={700}>
            {translate('pages.login.signup', 'Sign up')}
          </Anchor>
        </Text>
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
