import type { Meta, StoryObj } from '@storybook/react';
import { Form } from 'react-final-form';
import { Phase2ChildrenInfo } from './Phase2ChildrenInfo';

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
    routes: mockRoutes,
    formData: { children: [{ id: '1', name: '', school: '', route: '' }] },
    onAddChild: () => {},
    onRemoveChild: () => {},
  },
};

export const WithOneChild: Story = {
  args: {
    schools: mockSchools,
    routes: mockRoutes,
    formData: {
      children: [
        {
          id: '1',
          name: 'Jane Doe',
          school: 'yob',
          route: 'yob-a',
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
    routes: mockRoutes,
    formData: {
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
    onAddChild: () => {},
    onRemoveChild: () => {},
  },
};
