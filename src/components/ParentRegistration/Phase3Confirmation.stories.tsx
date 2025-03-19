import type { Meta, StoryObj } from '@storybook/react';
import { Phase3Confirmation } from './Phase3Confirmation';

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

const meta: Meta<typeof Phase3Confirmation> = {
  title: 'Registration/Phases/Phase3Confirmation',
  component: Phase3Confirmation,
};

export default meta;
type Story = StoryObj<typeof Phase3Confirmation>;

export const SingleChild: Story = {
  args: {
    schools: mockSchools,
    schoolRouteOptions: mockSchoolRouteOptions,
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
          dateOfBirth: '2015-01-01',
          school: '1',
          routeOption: '1',
        },
      ],
    },
  },
};

export const MultipleChildren: Story = {
  args: {
    schools: mockSchools,
    schoolRouteOptions: mockSchoolRouteOptions,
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
          dateOfBirth: '2015-01-01',
          school: '1',
          routeOption: '1',
        },
        {
          id: '2',
          name: 'John Doe Jr',
          dateOfBirth: '2017-03-15',
          school: '2',
          routeOption: '3',
        },
      ],
    },
  },
};
