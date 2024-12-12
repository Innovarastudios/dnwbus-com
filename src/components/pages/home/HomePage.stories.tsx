import type { Meta, StoryObj } from '@storybook/react';
import { allModes } from '../../../../.storybook/modes';
import { HomePage } from './HomePage';

const meta = {
  component: HomePage,
  parameters: {
    chromatic: {
      modes: {
        ...allModes,
        mobile: {
          ...allModes.mobile,
          styles: {
            ...allModes.mobile.styles,
            height: '2000px',
          },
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