import type { Meta, StoryObj } from '@storybook/react';
import { SiteHeader } from './SiteHeader';

const meta = {
  component: SiteHeader,
} satisfies Meta<typeof SiteHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
