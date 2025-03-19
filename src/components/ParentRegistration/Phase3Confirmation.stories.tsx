import type { Meta, StoryObj } from '@storybook/react';
import { Phase3Confirmation } from './Phase3Confirmation';

const mockSchools = [
  { value: 'yob', label: 'Yeshiva of Brooklyn' },
  { value: 'mds', label: 'Manhattan Day School' },
];

const mockRoutes = {
  yob: [
    { value: 'yob-a', label: 'Brooklyn Route A' },
    { value: 'yob-b', label: 'Brooklyn Route B' },
  ],
  mds: [
    { value: 'mds-a', label: 'Manhattan Route A' },
    { value: 'mds-b', label: 'Manhattan Route B' },
  ],
};

const mockPricing = {
  'yob-a': 500,
  'yob-b': 600,
  'mds-a': 550,
  'mds-b': 650,
};

const meta: Meta<typeof Phase3Confirmation> = {
  title: 'Registration/Phases/Phase3Confirmation',
  component: Phase3Confirmation,
};

export default meta;
type Story = StoryObj<typeof Phase3Confirmation>;

export const SingleChild: Story = {
  args: {
    schools: mockSchools,
    routes: mockRoutes,
    pricing: mockPricing,
    formData: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      phone: '123-456-7890',
      address: '123 Main St',
      children: [
        {
          id: '1',
          name: 'Jane Doe',
          school: 'yob',
          route: 'yob-a',
        },
      ],
    },
  },
};

export const MultipleChildren: Story = {
  args: {
    schools: mockSchools,
    routes: mockRoutes,
    pricing: mockPricing,
    formData: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      phone: '123-456-7890',
      address: '123 Main St',
      children: [
        {
          id: '1',
          name: 'Jane Doe',
          school: 'yob',
          route: 'yob-a',
        },
        {
          id: '2',
          name: 'John Doe Jr',
          school: 'mds',
          route: 'mds-b',
        },
      ],
    },
  },
};
