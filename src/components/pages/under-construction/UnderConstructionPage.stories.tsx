import type { Meta, StoryObj } from '@storybook/react';
import { allModes } from '../../../../.storybook/modes';
import { UnderConstructionPage } from './UnderConstructionPage';

const meta = {
  component: UnderConstructionPage,
  parameters: {
    viewport: {
      viewports: {
        mobile: {
          name: 'Mobile',
          styles: { width: '480px', height: '2000px' },
        },
      },
    },
    chromatic: {
      modes: allModes,
    },
  },
} satisfies Meta<typeof UnderConstructionPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
};
