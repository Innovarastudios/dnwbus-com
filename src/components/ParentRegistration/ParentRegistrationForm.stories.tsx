import type { Meta, StoryObj } from '@storybook/react';
import { ParentRegistrationForm } from './ParentRegistrationForm';
import { Phase1ParentInfo } from './Phase1ParentInfo';
import { Phase2ChildrenInfo } from './Phase2ChildrenInfo';
import { Phase3Confirmation } from './Phase3Confirmation';

const mockSchools = [
  { id: 1, name: 'Yeshiva of Brooklyn' },
  { id: 2, name: 'Manhattan Day School' },
];

const mockRoutes = {
  yob: [
    { id: 1, name: 'Brooklyn Route A' },
    { id: 2, name: 'Brooklyn Route B' },
  ],
  mds: [
    { id: 1, name: 'Manhattan Route A' },
    { id: 2, name: 'Manhattan Route B' },
  ],
};

const mockPricing = {
  'yob-a': 500,
  'yob-b': 600,
  'mds-a': 550,
  'mds-b': 650,
};

const meta: Meta<typeof ParentRegistrationForm> = {
  title: 'Registration/ParentRegistrationForm',
  component: ParentRegistrationForm,
};

export default meta;
type Story = StoryObj<typeof ParentRegistrationForm>;

export const Phase1View: Story = {
  args: {
    buttonText: 'Next',
    initialValues: {},
    onFormSubmit: async () => {},
    children: <Phase1ParentInfo email="john@example.com" />,
  },
};

export const Phase2View: Story = {
  args: {
    buttonText: 'Next',
    onBack: () => {},
    initialValues: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      phone: '123-456-7890',
      address: '123 Main St',
      children: [
        { id: '1', name: '', dateOfBirth: '', school: '', routeOption: '' },
      ],
    },
    onFormSubmit: async () => {},
    children: (
      <Phase2ChildrenInfo
        schools={mockSchools}
        schoolRouteOptions={mockRoutes}
        formData={{
          children: [
            { id: '1', name: '', dateOfBirth: '', school: '', routeOption: '' },
          ],
        }}
        onAddChild={() => {}}
        onRemoveChild={() => {}}
      />
    ),
  },
};

export const Phase3View: Story = {
  args: {
    buttonText: 'Submit Registration',
    onBack: () => {},
    initialValues: {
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
          school: 'yob',
          routeOption: 'yob-a',
        },
      ],
    },
    onFormSubmit: async () => {},
    children: (
      <Phase3Confirmation
        schools={mockSchools}
        schoolRouteOptions={mockRoutes}
        formData={{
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
              school: 'yob',
              routeOption: 'yob-a',
            },
          ],
        }}
      />
    ),
  },
};
