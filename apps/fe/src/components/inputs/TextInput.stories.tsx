import type { Meta, StoryObj } from '@storybook/react';
import { TextInput } from './TextInput';

const meta = {
  title: 'Components/Inputs/TextInput',
  component: TextInput,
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
} satisfies Meta<typeof TextInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    label: 'First Name',
    placeholder: 'Enter first name',
    variant: 'primary',
  },
};

export const Default: Story = {
  args: {
    label: 'First Name',
    placeholder: 'Enter first name',
    variant: 'default',
  },
};

export const Email: Story = {
  args: {
    label: 'Email',
    placeholder: 'Enter email',
    variant: 'primary',
    type: 'email',
  },
};

export const Phone: Story = {
  args: {
    label: 'Phone Number',
    placeholder: 'Enter phone number',
    variant: 'primary',
    type: 'tel',
  },
};

export const Required: Story = {
  args: {
    label: 'Last Name',
    placeholder: 'Enter last name',
    required: true,
    variant: 'primary',
  },
};

export const WithError: Story = {
  args: {
    label: 'Email',
    placeholder: 'Enter email',
    error: 'Invalid email address',
    variant: 'primary',
  },
};

export const Disabled: Story = {
  args: {
    label: 'Phone Number',
    placeholder: 'Enter phone number',
    disabled: true,
    variant: 'primary',
  },
};

export const WithDescription: Story = {
  args: {
    label: 'Email',
    placeholder: 'Enter email',
    description: 'We will use this email to contact you',
    variant: 'primary',
  },
};
