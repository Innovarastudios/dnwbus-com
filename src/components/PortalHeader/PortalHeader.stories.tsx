import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { PortalHeader } from './PortalHeader';

const meta = {
  component: PortalHeader,
} satisfies Meta<typeof PortalHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    isAdmin: false,
    onLogoutAction: fn(),
  },
};

export const UserIsAdmin: Story = {
  args: {
    isAdmin: true,
    onLogoutAction: fn(),
  },
};
