import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

const meta = {
  title: 'Components/Button',
  component: Button,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['filled', 'outline', 'default'],
    },
    color: {
      control: 'select',
      options: ['schoolBusYellow', 'stopSignRed', 'gray'],
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    children: 'Sign up',
    variant: 'filled',
    color: 'schoolBusYellow',
  },
};

export const Default: Story = {
  args: {
    children: 'Log in',
    variant: 'default',
  },
};

export const StopSignRed: Story = {
  args: {
    children: 'Book a charter',
    variant: 'filled',
    color: 'stopSignRed',
    size: 'lg',
  },
};

export const Loading: Story = {
  args: {
    children: 'Loading...',
    loading: true,
    variant: 'filled',
  },
};

export const Disabled: Story = {
  args: {
    children: 'Disabled',
    disabled: true,
    variant: 'filled',
  },
};

export const FullWidth: Story = {
  args: {
    children: 'Full Width Button',
    fullWidth: true,
    variant: 'filled',
  },
};
