import type { Meta, StoryObj } from '@storybook/react';
import { HomePage } from './HomePage';

const meta = {
  component: HomePage,
  parameters: {
    viewport: {
      viewports: {
        mobile: {
          name: 'Mobile',
          styles: { width: '480px', height: '2000px' },
        },
      },
    },
  },
} satisfies Meta<typeof HomePage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
};
