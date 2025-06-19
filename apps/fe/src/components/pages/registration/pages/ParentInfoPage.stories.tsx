import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { ParentInfoPage } from './ParentInfoPage';

const meta = {
  component: ParentInfoPage,
} satisfies Meta<typeof ParentInfoPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    value: {
      prefix: 'Mrs.',
      first_name: 'Jane',
      last_name: 'Doe',
      email: 'jane@example.com',
      phone_number: '123-456-7890',
      address: '123 Main St',
      address_components: null,
    },
    onChange: fn(),
    onNext: fn(),
  },
};
