import type { Meta, StoryObj } from '@storybook/react';
import { ParentRegistrationForm } from './ParentRegistrationForm';
import { Phase1ParentInfo } from './Phase1ParentInfo';
import { Phase2ChildrenInfo } from './Phase2ChildrenInfo';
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
    children: <Phase1ParentInfo />,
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
      children: [{ id: '1', name: '', school: '', route: '' }],
    },
    onFormSubmit: async () => {},
    children: (
      <Phase2ChildrenInfo
        schools={mockSchools}
        routes={mockRoutes}
        formData={{
          children: [{ id: '1', name: '', school: '', route: '' }],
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
          school: 'yob',
          route: 'yob-a',
        },
      ],
    },
    onFormSubmit: async () => {},
    children: (
      <Phase3Confirmation
        schools={mockSchools}
        routes={mockRoutes}
        pricing={mockPricing}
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
              school: 'yob',
              route: 'yob-a',
            },
          ],
        }}
      />
    ),
  },
};
