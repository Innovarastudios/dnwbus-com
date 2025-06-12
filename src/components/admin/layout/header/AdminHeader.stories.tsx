import type { Meta, StoryObj } from '@storybook/react';
import { AdminHeader } from './AdminHeader';

const meta = {
  component: AdminHeader,
} satisfies Meta<typeof AdminHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
