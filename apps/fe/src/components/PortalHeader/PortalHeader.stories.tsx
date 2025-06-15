import type { Meta, StoryObj } from '@storybook/react';
import { PortalHeader } from './PortalHeader';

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
