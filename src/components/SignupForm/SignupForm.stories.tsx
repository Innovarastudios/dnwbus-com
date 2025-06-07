import type { Meta, StoryObj } from '@storybook/react';
import { SignupForm } from './SignupForm';

const meta = {
  component: SignupForm,
} satisfies Meta<typeof SignupForm>;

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
