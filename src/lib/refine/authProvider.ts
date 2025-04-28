import { AuthProvider, HttpError } from '@refinedev/core';
import { notifications } from '@mantine/notifications';
import { getAuthClient } from '../auth/client';

const authProvider: AuthProvider = {
  login: async ({ email, password }) => {
    try {
      // sign in with email and password
      const authClient = await getAuthClient();
      await authClient.signIn(email, password);
      return {
        success: true,
      };
    } catch (error: unknown) {
      return {
        success: false,
        error: error as HttpError | Error | undefined,
      };
    }
  },
  register: async ({ email, password }) => {
    try {
      const authClient = await getAuthClient();
      await authClient.signUp(email, password);
      return {
        success: true,
      };
    } catch (error: unknown) {
      return {
        success: false,
        error: error as HttpError | Error | undefined,
      };
    }
  },
  forgotPassword: async ({ email }) => {
    try {
      const authClient = await getAuthClient();
      await authClient.forgotPassword(email);
      notifications.show({
        title: 'Success',
        message:
          "Please check your email for a link to reset your password. If it doesn't appear within a few minutes, check your spam folder.",
      });
      return {
        success: true,
      };
    } catch (error: unknown) {
      return {
        success: false,
        error: error as HttpError | Error | undefined,
      };
    }
  },
  updatePassword: async ({ password }) => {
    try {
      const authClient = await getAuthClient();
      await authClient.updatePassword(password);
      return {
        success: true,
        redirectTo: '/',
      };
    } catch (error: unknown) {
      return {
        success: false,
        error: error as HttpError | Error | undefined,
      };
    }
  },
  logout: async () => {
    try {
      const authClient = await getAuthClient();
      await authClient.signOut();
      return {
        success: true,
        redirectTo: '/',
      };
    } catch (error: unknown) {
      return {
        success: false,
        error: error as HttpError | Error | undefined,
      };
    }
  },
  onError: async (error) => {
    console.error(error);
    return { error };
  },
  check: async () => {
    try {
      const authClient = await getAuthClient();
      const isAuthenticated = await authClient.isUserAuthenticated();
      if (isAuthenticated) {
        return {
          authenticated: true,
        };
      }

      return {
        authenticated: false,
        error: {
          message: 'Check failed',
          name: 'Session not found',
        },
        logout: true,
        redirectTo: '/login',
      };
    } catch (error: unknown) {
      return {
        authenticated: false,
        error: (error as HttpError | Error | undefined) || {
          message: 'Check failed',
          name: 'Session not found',
        },
        logout: true,
        redirectTo: '/login',
      };
    }
  },
  getPermissions: async () => {
    const authClient = await getAuthClient();
    const isAdmin = await authClient.isAdmin();

    if (isAdmin) {
      return 'admin';
    }

    return null;
  },
  getIdentity: async () => {
    const authClient = await getAuthClient();
    const user = await authClient.getUser();

    return user ?? null;
  },
};

export default authProvider;
