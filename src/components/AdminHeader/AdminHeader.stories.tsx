import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { AdminHeader } from './AdminHeader';

const meta = {
  component: AdminHeader,
} satisfies Meta<typeof AdminHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    onLogoutAction: fn(),
  },
};
