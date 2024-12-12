import type { Meta, StoryObj } from '@storybook/react';
import { DnwLogo } from './DnwLogo';

const meta = {
  component: DnwLogo,
} satisfies Meta<typeof DnwLogo>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
};
