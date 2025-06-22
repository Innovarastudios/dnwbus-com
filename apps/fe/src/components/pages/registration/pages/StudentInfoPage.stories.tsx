import type { Meta, StoryObj } from '@storybook/react';
import { fn } from 'storybook/test';
import { Money } from 'ts-money';
import { StudentInfoPage } from './StudentInfoPage';
import { StudentGrade } from '@/lib/registration/interfaces';

const meta = {
  component: StudentInfoPage,
} satisfies Meta<typeof StudentInfoPage>;

export default meta;

type Story = StoryObj<typeof meta>;

const schools = [
  { id: 1, name: 'School A', code: 'SA', type: 'Elementary' },
  { id: 2, name: 'School B', code: 'SB', type: 'High School' },
];

const routeOptionsBySchool = {
  1: [
    {
      id: 1,
      name: 'Route 1',
      price: new Money(10000, 'CAD'),
      is_door_to_door_offered: false,
      door_to_door_price_per_family_units: null,
      door_to_door_price_per_student_units: null,
    },
  ],
  2: [
    {
      id: 2,
      name: 'Route 2',
      price: new Money(12000, 'CAD'),
      is_door_to_door_offered: true,
      door_to_door_price_per_family_units: 5000,
      door_to_door_price_per_student_units: 2000,
    },
  ],
};

export const Default: Story = {
  args: {
    value: [
      {
        name: 'Jimmy',
        age: 7,
        grade: StudentGrade.Grade1,
        school_id: 1,
        route_option_id: 1,
      },
    ],
    onChange: fn(),
    schools,
    routeOptionsBySchool,
    onNext: fn(),
    onBack: fn(),
  },
};
