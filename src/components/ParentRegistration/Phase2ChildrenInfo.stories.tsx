import type { Meta, StoryObj } from '@storybook/react';
import { Form } from 'react-final-form';
import { Phase2ChildrenInfo } from './Phase2ChildrenInfo';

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

const meta: Meta<typeof Phase2ChildrenInfo> = {
  title: 'Registration/Phases/Phase2ChildrenInfo',
  component: Phase2ChildrenInfo,
  decorators: [(Story) => <Form onSubmit={() => {}}>{() => <Story />}</Form>],
};

export default meta;
type Story = StoryObj<typeof Phase2ChildrenInfo>;

export const Empty: Story = {
  args: {
    schools: mockSchools,
    schoolRouteOptions: mockSchoolRouteOptions,
    formData: {
      children: [
        { id: '1', name: '', dateOfBirth: '', school: '', routeOption: '' },
      ],
    },
    onAddChild: () => {},
    onRemoveChild: () => {},
  },
};

export const WithOneChild: Story = {
  args: {
    schools: mockSchools,
    schoolRouteOptions: mockSchoolRouteOptions,
    formData: {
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
    onAddChild: () => {},
    onRemoveChild: () => {},
  },
};

export const WithMultipleChildren: Story = {
  args: {
    schools: mockSchools,
    schoolRouteOptions: mockSchoolRouteOptions,
    formData: {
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
    onAddChild: () => {},
    onRemoveChild: () => {},
  },
};
