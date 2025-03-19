import type { Meta, StoryObj } from '@storybook/react';
import { Form } from 'react-final-form';
import { Phase1ParentInfo } from './Phase1ParentInfo';

const meta: Meta<typeof Phase1ParentInfo> = {
  title: 'Registration/Phases/Phase1ParentInfo',
  component: Phase1ParentInfo,
  decorators: [(Story) => <Form onSubmit={() => {}}>{() => <Story />}</Form>],
  args: {
    email: 'john@example.com',
  },
};

export default meta;
type Story = StoryObj<typeof Phase1ParentInfo>;

export const Empty: Story = {};

export const Filled: Story = {
  decorators: [
    (Story) => (
      <Form
        onSubmit={() => {}}
        initialValues={{
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          phone: '123-456-7890',
          address: '123 Main St',
        }}
      >
        {() => <Story />}
      </Form>
    ),
  ],
};
