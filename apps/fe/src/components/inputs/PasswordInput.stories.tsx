import type { Meta, StoryObj } from '@storybook/react';
import { PasswordInput } from './PasswordInput';

const meta = {
  title: 'Components/Inputs/PasswordInput',
  component: PasswordInput,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'default'],
    },
  },
} satisfies Meta<typeof PasswordInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    label: 'Password',
    placeholder: 'Your password',
    variant: 'primary',
  },
};

export const Default: Story = {
  args: {
    label: 'Password',
    placeholder: 'Your password',
    variant: 'default',
  },
};

export const Required: Story = {
  args: {
    label: 'Password',
    placeholder: 'Your password',
    required: true,
    variant: 'primary',
  },
};

export const WithError: Story = {
  args: {
    label: 'Password',
    placeholder: 'Your password',
    error: 'Password must be 8-32 characters long',
    variant: 'primary',
  },
};

export const Disabled: Story = {
  args: {
    label: 'Password',
    placeholder: 'Your password',
    disabled: true,
    variant: 'primary',
  },
};

export const WithDescription: Story = {
  args: {
    label: 'Password',
    placeholder: 'Your password',
    description: 'Must be 8-32 characters long',
    variant: 'primary',
  },
};
