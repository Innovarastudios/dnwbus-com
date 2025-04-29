import type { Meta, StoryObj } from '@storybook/react';
import { AuthForm } from './AuthForm';

const meta = {
  component: AuthForm,
} satisfies Meta<typeof AuthForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
};

export const WithMessage: Story = {
  args: {
    message: 'Check your email for a confirmation link',
  },
};
