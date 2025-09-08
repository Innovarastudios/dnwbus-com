import type { Meta, StoryObj } from '@storybook/react';
import { ChartersPage } from './ChartersPage';

const meta = {
  component: ChartersPage,
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: '/charters',
      },
    },
  },
} satisfies Meta<typeof ChartersPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
};
