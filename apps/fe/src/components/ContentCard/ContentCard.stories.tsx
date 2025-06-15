import type { Meta, StoryObj } from '@storybook/react';
import { ContentCard } from './ContentCard';

const meta = {
  component: ContentCard,
} satisfies Meta<typeof ContentCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: 'We are a small company, with big hearts.',
    children: (
      <>
        Committed to safely transport- ing your children to and from school.
        After starting out in 2016 with only two buses, we now have 31 buses in
        our fleet, serving over 23 schools, with over 1000 students in our care.
        We welcome all inquiries and are always available to discuss your needs.
      </>
    ),
  },
};
