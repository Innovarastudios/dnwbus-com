import type { Meta, StoryObj } from '@storybook/react';

import { ContactInfo } from './ContactInfo';

const meta = {
  component: ContactInfo,
} satisfies Meta<typeof ContactInfo>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};