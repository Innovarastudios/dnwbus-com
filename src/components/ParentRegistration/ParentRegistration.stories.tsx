import type { Meta, StoryObj } from '@storybook/react';
import { ParentRegistration } from './ParentRegistration';

const mockSchools = [
  { id: 1, name: 'Yeshiva of Brooklyn' },
  { id: 2, name: 'Manhattan Day School' },
];

const mockSchoolRouteOptions = {
  1: [
    { id: 1, name: 'Full Year', price_units: 5000, price_currency: 'CAD' },
    { id: 2, name: 'Semester Only', price_units: 2500, price_currency: 'CAD' },
  ],
  2: [
    { id: 3, name: 'Full Year', price_units: 5500, price_currency: 'CAD' },
    { id: 4, name: 'Semester Only', price_units: 2750, price_currency: 'CAD' },
  ],
};

const meta = {
  title: 'Registration/ParentRegistration',
  component: ParentRegistration,
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof ParentRegistration>;

export default meta;
type Story = StoryObj<typeof ParentRegistration>;

export const Default: Story = {
  args: {
    userEmail: 'user@example.com',
    schools: mockSchools,
    schoolRouteOptions: mockSchoolRouteOptions,
    onSubmit: async (data) => {
      console.log('Form submitted:', data);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      alert('Registration submitted successfully!');
    },
  },
};
