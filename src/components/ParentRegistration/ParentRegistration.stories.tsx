import type { Meta, StoryObj } from '@storybook/react';
import { ParentRegistration } from './ParentRegistration';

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
    schools: [
      { value: 'school1', label: 'School One' },
      { value: 'school2', label: 'School Two' },
    ],
    routes: {
      school1: [
        { value: 'route1-1', label: 'Route 1A' },
        { value: 'route1-2', label: 'Route 1B' },
      ],
      school2: [
        { value: 'route2-1', label: 'Route 2A' },
        { value: 'route2-2', label: 'Route 2B' },
      ],
    },
    pricing: {
      'route1-1': 100,
      'route1-2': 150,
      'route2-1': 125,
      'route2-2': 175,
    },
    onSubmit: async (data) => {
      console.log('Form submitted:', data);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      alert('Registration submitted successfully!');
    },
  },
};
