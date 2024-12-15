import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { AuthForm } from './AuthForm';

const meta = {
  component: AuthForm,
} satisfies Meta<typeof AuthForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    onSignInAction: fn(),
    onSignUpAction: fn(),
  },
};

export const WithMessage: Story = {
  args: {
    onSignInAction: fn(),
    onSignUpAction: fn(),
    message: 'Check your email for a confirmation link',
  },
};
