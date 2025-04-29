import React from 'react';
import type {
  ForgotPasswordFormTypes,
  LoginFormTypes,
  AuthPageProps as RefineAuthPageProps,
  RegisterFormTypes,
  UpdatePasswordFormTypes,
} from '@refinedev/core';
import type { BoxProps, CardProps } from '@mantine/core';
import type { UseFormInput } from '@mantine/form';
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  UpdatePasswordPage,
} from './components';

export type FormPropsType<T> = UseFormInput<T> & {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSubmit?: (values: any) => void;
};

export type AuthProps<T> = RefineAuthPageProps<
  BoxProps,
  CardProps,
  FormPropsType<T>
>;

type LoginPageProps = {
  type: 'login';
} & AuthProps<LoginFormTypes>;

type RegisterPageProps = {
  type: 'register';
} & AuthProps<RegisterFormTypes>;

type ForgotPasswordPageProps = {
  type: 'forgotPassword';
} & AuthProps<ForgotPasswordFormTypes>;

type UpdatePasswordPageProps = {
  type: 'updatePassword';
} & AuthProps<UpdatePasswordFormTypes>;

type AuthPageProps =
  | LoginPageProps
  | RegisterPageProps
  | ForgotPasswordPageProps
  | UpdatePasswordPageProps;

/**
 * **refine** has a default auth page form served on the `/login` route when the `authProvider` configuration is provided.
 * @param title is not implemented yet.
 * @see {@link https://refine.dev/docs/api-reference/mantine/components/mantine-auth-page/} for more details.
 */
export const AuthPage: React.FC<AuthPageProps> = (props) => {
  const { type } = props;

  const renderView = () => {
    switch (type) {
      case 'register':
        return <RegisterPage {...props} />;
      case 'forgotPassword':
        return <ForgotPasswordPage {...props} />;
      case 'updatePassword':
        return <UpdatePasswordPage {...props} />;
      default:
        return <LoginPage {...props} />;
    }
  };

  return <>{renderView()}</>;
};
