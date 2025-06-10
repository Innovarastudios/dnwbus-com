import type { Meta, StoryObj } from '@storybook/react';
import { EmptyState, IllustrationType } from './EmptyState';

const meta = {
  component: EmptyState,
} satisfies Meta<typeof EmptyState>;

export default meta;

type Story = StoryObj<typeof meta>;

export const NoData: Story = {
  args: {
    title: "Let's get you registered",
    description:
      "You haven't registered yet for the 2025-2026 school year. Once you register, you'll be able to view and manage your registration here.",
    buttonText: 'Register Now',
    buttonHref: '/portal/register',
    illustrationType: IllustrationType.NoData,
  },
};

export const InProgress: Story = {
  args: {
    title: 'Pick up where you left off',
    description:
      "You've started your registration for the 2025-2026 school year, but haven't finished it yet. You can continue where you left off by clicking the button below.",
    buttonText: 'Continue Registration',
    buttonHref: '/portal/register',
    illustrationType: IllustrationType.InProgress,
  },
};
