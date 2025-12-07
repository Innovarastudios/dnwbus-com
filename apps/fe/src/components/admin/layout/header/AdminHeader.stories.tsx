import type { Meta, StoryObj } from '@storybook/react';
import { fn } from 'storybook/test';
import type { AuthClient } from '@/lib/auth/client/interface';
import { AdminHeader } from './AdminHeader';

// Mock authenticated auth client
const mockAuthClient: AuthClient = {
  isUserAuthenticated: async () => true,
  isAdmin: async () => true,
  getUser: async () => ({ email: 'admin@example.com', name: 'Admin User' }),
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
  component: AdminHeader,
} satisfies Meta<typeof AdminHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
