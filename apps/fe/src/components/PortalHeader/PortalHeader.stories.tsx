import type { Meta, StoryObj } from '@storybook/react';
import { fn } from 'storybook/test';
import type { AuthClient } from '@/lib/auth/client/interface';
import { PortalHeader } from './PortalHeader';

// Mock authenticated auth client
const mockAuthClient: AuthClient = {
  isUserAuthenticated: async () => true,
  isAdmin: async () => false,
  getUser: async () => ({ email: 'user@example.com', name: 'Test User' }),
  signOut: fn(),
  signIn: fn(),
  signUp: fn(),
  forgotPassword: fn(),
  updatePassword: fn(),
};

// Set up global mock for auth client
if (typeof window !== 'undefined') {
  (window as any).__STORYBOOK_AUTH_CLIENT_MOCK__ = mockAuthClient;
}

const meta = {
  component: PortalHeader,
} satisfies Meta<typeof PortalHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    isAdmin: false,
  },
};

export const UserIsAdmin: Story = {
  args: {
    isAdmin: true,
  },
};
