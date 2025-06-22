import type { Meta, StoryObj } from '@storybook/react';
import { fn } from 'storybook/test';
import { Money } from 'ts-money';
import { StudentGrade } from '@/lib/registration/interfaces';
import { ReviewPage } from './ReviewPage';

const meta = {
  component: ReviewPage,
} satisfies Meta<typeof ReviewPage>;

export default meta;

type Story = StoryObj<typeof meta>;

const schools = [{ id: 1, name: 'School A', code: 'SA', type: 'Elementary' }];

const routeOptionsBySchool = {
  1: [
    {
      id: 1,
      name: 'Route 1',
      price: new Money(10000, 'CAD'),
      is_door_to_door_offered: true,
      door_to_door_price_per_family_units: 5000,
      door_to_door_price_per_student_units: 2000,
    },
  ],
};

const parentInfo = {
  prefix: 'Mr.',
  first_name: 'John',
  last_name: 'Doe',
  email: 'john@example.com',
  phone_number: '555-1234',
  address: '123 Main St',
  address_components: null,
};

const childrenInfo = [
  {
    name: 'Jimmy',
    age: 7,
    grade: StudentGrade.Grade1,
    school_id: 1,
    route_option_id: 1,
    door_to_door_selected: true,
  },
];

export const Terms: Story = {
  args: {
    parentInfo,
    childrenInfo,
    schools,
    routeOptionsBySchool,
    acknowledged: { terms: false, policies: false, payment: false },
    onAcknowledge: fn(),
    finalReviewMode: false,
    billingAddress: '',
    billingAddressComponents: null,
    useParentAddress: true,
    setBillingAddress: fn(),
    setBillingAddressComponents: fn(),
    setUseParentAddress: fn(),
    onNext: fn(),
    onBack: fn(),
  },
};

export const FinalReview: Story = {
  args: {
    parentInfo,
    childrenInfo,
    schools,
    routeOptionsBySchool,
    acknowledged: { terms: true, policies: true, payment: true },
    onAcknowledge: fn(),
    finalReviewMode: true,
    billingAddress: '123 Main St',
    billingAddressComponents: null,
    useParentAddress: true,
    setBillingAddress: fn(),
    setBillingAddressComponents: fn(),
    setUseParentAddress: fn(),
    onNext: fn(),
    onBack: fn(),
  },
};
