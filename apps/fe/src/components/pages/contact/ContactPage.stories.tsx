import type { Meta, StoryObj } from '@storybook/react';
import { ContactPage } from './ContactPage';

const meta = {
  component: ContactPage,
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: '/contact',
      },
    },
  },
} satisfies Meta<typeof ContactPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
};
