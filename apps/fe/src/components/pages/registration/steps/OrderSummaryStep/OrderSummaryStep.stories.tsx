import type { Meta, StoryObj } from '@storybook/react';
import { Money } from 'ts-money';
import { OrderSummaryStep } from './OrderSummaryStep';

const meta: Meta<typeof OrderSummaryStep> = {
  component: OrderSummaryStep,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof OrderSummaryStep>;

// Mock data for stories
const mockParentInfo = {
  prefix: 'Mrs.',
  first_name: 'Sarah',
  last_name: 'Johnson',
  email: 'sarah.johnson@email.com',
  phone_number: '(416) 555-0123',
  address: '45 Maple Street, Toronto, ON M4X 1K2',
  address_components: null,
};

const mockSchools = [
  {
    id: 1,
    name: 'Riverside Elementary School',
    code: 'RES',
    type: 'Elementary',
  },
  {
    id: 2,
    name: 'Oakwood Middle School',
    code: 'OMS',
    type: 'Middle School',
  },
];

const mockRouteOptions = [
  {
    id: 1,
    name: 'Route A - Downtown to Riverside',
    price: new Money(45000, 'CAD'), // $450
    is_door_to_door_offered: true,
    door_to_door_price_per_family_units: null,
    door_to_door_price_per_student_units: 70000, // $700
  },
  {
    id: 2,
    name: 'Route B - North End to Oakwood',
    price: new Money(38000, 'CAD'), // $380
    is_door_to_door_offered: true,
    door_to_door_price_per_family_units: null,
    door_to_door_price_per_student_units: 50000, // $500
  },
];

const mockStudents = [
  {
    name: 'Emma Johnson',
    age: 8,
    grade: '3',
    school_id: 1,
    route_option_id: 1,
  },
  {
    name: 'Liam Johnson',
    age: 6,
    grade: '1',
    school_id: 1,
    route_option_id: 1,
  },
];

const mockDoorToDoorSettings = {
  1: true, // Route 1 has door-to-door enabled
  2: false, // Route 2 has door-to-door disabled
};

export const Default: Story = {
  args: {
    parentInfo: mockParentInfo,
    students: mockStudents,
    schools: mockSchools,
    routeOptions: mockRouteOptions,
    doorToDoorSettings: mockDoorToDoorSettings,
    taxRate: 0.13,
    onEditParentInfo: () => console.log('Edit parent info'),
    onEditStudents: () => console.log('Edit students'),
  },
};

export const MultiChildDiscountScenario: Story = {
  args: {
    parentInfo: {
      ...mockParentInfo,
      first_name: 'Jennifer',
      last_name: 'Wilson',
      email: 'jennifer.wilson@email.com',
    },
    students: [
      {
        name: 'Sophia Wilson',
        age: 10,
        grade: '5',
        school_id: 1,
        route_option_id: 1, // Same route as sibling
      },
      {
        name: 'Mason Wilson',
        age: 7,
        grade: '2',
        school_id: 1,
        route_option_id: 1, // Same route as sibling - will get discount
      },
    ],
    schools: mockSchools,
    routeOptions: mockRouteOptions,
    doorToDoorSettings: mockDoorToDoorSettings,
    taxRate: 0.13,
    onEditParentInfo: () => console.log('Edit parent info'),
    onEditStudents: () => console.log('Edit students'),
  },
  parameters: {
    docs: {
      description: {
        story:
          'This scenario shows the multi-child discount where Sophia pays the full $700 for door-to-door service, and Mason receives a 70% discount, paying only $210 (30% of $700). The discount saves the family $490.',
      },
    },
  },
};

export const ThreeChildrenSameRoute: Story = {
  args: {
    parentInfo: {
      ...mockParentInfo,
      first_name: 'Michael',
      last_name: 'Chen',
      email: 'michael.chen@email.com',
    },
    students: [
      {
        name: 'Olivia Chen',
        age: 12,
        grade: '7',
        school_id: 1,
        route_option_id: 1,
      },
      {
        name: 'Noah Chen',
        age: 9,
        grade: '4',
        school_id: 1,
        route_option_id: 1, // Gets discount
      },
      {
        name: 'Ava Chen',
        age: 6,
        grade: '1',
        school_id: 1,
        route_option_id: 1, // Gets discount
      },
    ],
    schools: mockSchools,
    routeOptions: mockRouteOptions,
    doorToDoorSettings: mockDoorToDoorSettings,
    taxRate: 0.13,
    onEditParentInfo: () => console.log('Edit parent info'),
    onEditStudents: () => console.log('Edit students'),
  },
  parameters: {
    docs: {
      description: {
        story:
          'Three children on the same route: Olivia pays full price ($700), while Noah and Ava each get 70% discount (paying $210 each). Total savings: $980.',
      },
    },
  },
};

export const MixedRoutesAndServices: Story = {
  args: {
    parentInfo: {
      ...mockParentInfo,
      first_name: 'Lisa',
      last_name: 'Martinez',
      email: 'lisa.martinez@email.com',
    },
    students: [
      {
        name: 'Isabella Martinez',
        age: 11,
        grade: '6',
        school_id: 1,
        route_option_id: 1, // Route 1 with door-to-door
      },
      {
        name: 'Diego Martinez',
        age: 8,
        grade: '3',
        school_id: 1,
        route_option_id: 1, // Same route, gets discount
      },
      {
        name: 'Sofia Martinez',
        age: 14,
        grade: '9',
        school_id: 2,
        route_option_id: 2, // Different route, no door-to-door
      },
    ],
    schools: mockSchools,
    routeOptions: mockRouteOptions,
    doorToDoorSettings: {
      1: true, // Route 1 has door-to-door
      2: false, // Route 2 no door-to-door
    },
    taxRate: 0.13,
    onEditParentInfo: () => console.log('Edit parent info'),
    onEditStudents: () => console.log('Edit students'),
  },
  parameters: {
    docs: {
      description: {
        story:
          'Mixed scenario: Isabella and Diego share Route 1 with door-to-door (Diego gets 70% discount), while Sofia takes Route 2 with no door-to-door service.',
      },
    },
  },
};

export const NoDiscounts: Story = {
  args: {
    parentInfo: mockParentInfo,
    students: [
      {
        name: 'Alexander Thompson',
        age: 9,
        grade: '4',
        school_id: 1,
        route_option_id: 1,
      },
    ],
    schools: mockSchools,
    routeOptions: mockRouteOptions,
    doorToDoorSettings: mockDoorToDoorSettings,
    taxRate: 0.13,
    onEditParentInfo: () => console.log('Edit parent info'),
    onEditStudents: () => console.log('Edit students'),
  },
  parameters: {
    docs: {
      description: {
        story:
          'Single child scenario with door-to-door service. No discounts are applied since there\'s only one child.',
      },
    },
  },
};

export const NoDiscountsNoDoorToDoor: Story = {
  args: {
    parentInfo: {
      ...mockParentInfo,
      first_name: 'David',
      last_name: 'Anderson',
      email: 'david.anderson@email.com',
    },
    students: [
      {
        name: 'Emily Anderson',
        age: 10,
        grade: '5',
        school_id: 1,
        route_option_id: 1,
      },
      {
        name: 'James Anderson',
        age: 7,
        grade: '2',
        school_id: 2,
        route_option_id: 2,
      },
    ],
    schools: mockSchools,
    routeOptions: mockRouteOptions,
    doorToDoorSettings: {}, // No door-to-door service selected
    taxRate: 0.13,
    onEditParentInfo: () => console.log('Edit parent info'),
    onEditStudents: () => console.log('Edit students'),
  },
  parameters: {
    docs: {
      description: {
        story:
          'Multiple children on different routes with no door-to-door service selected. Shows the simplest payment summary with just "Subtotal" (not "Subtotal After Discounts").',
      },
    },
  },
};

export const WithoutEditButtons: Story = {
  args: {
    parentInfo: mockParentInfo,
    students: mockStudents,
    schools: mockSchools,
    routeOptions: mockRouteOptions,
    doorToDoorSettings: mockDoorToDoorSettings,
    taxRate: 0.13,
    // No edit handlers - buttons won't show
  },
  parameters: {
    docs: {
      description: {
        story:
          'Order summary without edit buttons - useful for final confirmation screens where editing is not allowed.',
      },
    },
  },
};
