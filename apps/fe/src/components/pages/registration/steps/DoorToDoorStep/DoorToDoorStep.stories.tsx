import type { Meta, StoryObj } from '@storybook/react';
import { Money } from 'ts-money';
import { StudentGrade } from '@/lib/registration/interfaces';
import { ChildInfo, RouteOption, SchoolOption } from '../StudentInfoStep';
import { DoorToDoorStep } from './DoorToDoorStep';

const meta: Meta<typeof DoorToDoorStep> = {
  component: DoorToDoorStep,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof meta>;

// Mock data
const mockSchools: SchoolOption[] = [
  {
    id: 1,
    name: 'Riverside Elementary',
    code: 'RES',
    type: 'elementary',
  },
  {
    id: 2,
    name: 'Central Middle School',
    code: 'CMS',
    type: 'middle',
  },
  {
    id: 3,
    name: 'Westfield High School',
    code: 'WHS',
    type: 'high',
  },
  {
    id: 4,
    name: 'Darchei Noam Minyan',
    code: 'DNM',
    type: 'Minyan',
  },
];

const mockRouteOptions: RouteOption[] = [
  {
    id: 123,
    name: 'Morning Route - Route 123',
    price: new Money(500, 'CAD'),
    is_door_to_door_offered: true,
    door_to_door_price_per_family_units: 62500,
    door_to_door_price_per_student_units: 7500,
  },
  {
    id: 456,
    name: 'Afternoon Route - Route 456',
    price: new Money(480, 'CAD'),
    is_door_to_door_offered: true,
    door_to_door_price_per_family_units: null,
    door_to_door_price_per_student_units: 45,
  },
  {
    id: 789,
    name: 'Express Route - Route 789',
    price: new Money(600, 'CAD'),
    is_door_to_door_offered: false,
    door_to_door_price_per_family_units: null,
    door_to_door_price_per_student_units: null,
  },
];

const mockChildren: ChildInfo[] = [
  {
    name: 'Olivia Anderson',
    grade: StudentGrade.Grade3,
    age: 8,
    school_id: 1,
    route_option_id: 123,
    door_to_door_selected: false,
  },
  {
    name: 'Ethan Miller',
    grade: StudentGrade.Grade1,
    age: 6,
    school_id: 1,
    route_option_id: 123,
    door_to_door_selected: false,
  },
  {
    name: 'Sophia Davis',
    grade: StudentGrade.Grade5,
    age: 10,
    school_id: 2,
    route_option_id: 456,
    door_to_door_selected: false,
  },
  {
    name: 'Mason Johnson',
    grade: StudentGrade.Grade9,
    age: 14,
    school_id: 3,
    route_option_id: 789,
    door_to_door_selected: false,
  },
];

export const Default: Story = {
  args: {
    students: mockChildren,
    schools: mockSchools,
    routeOptions: mockRouteOptions,
    value: {},
    onChange: (settings) =>
      console.log('Door-to-door settings changed:', settings),
  },
};

export const WithDoorToDoorEnabled: Story = {
  args: {
    students: mockChildren,
    schools: mockSchools,
    routeOptions: mockRouteOptions,
    value: {
      123: true,
      456: false,
    },
    onChange: (settings) =>
      console.log('Door-to-door settings changed:', settings),
  },
};

export const SingleRoute: Story = {
  args: {
    students: [
      {
        name: 'Emma Wilson',
        grade: StudentGrade.Grade4,
        age: 9,
        school_id: 1,
        route_option_id: 123,
        door_to_door_selected: false,
      },
    ],
    schools: mockSchools,
    routeOptions: mockRouteOptions,
    value: {},
    onChange: (settings) =>
      console.log('Door-to-door settings changed:', settings),
  },
};

export const MultipleChildrenSameRoute: Story = {
  args: {
    students: [
      {
        name: 'Alex Thompson',
        grade: StudentGrade.Grade2,
        age: 7,
        school_id: 1,
        route_option_id: 123,
        door_to_door_selected: false,
      },
      {
        name: 'Maya Thompson',
        grade: StudentGrade.Grade4,
        age: 9,
        school_id: 1,
        route_option_id: 123,
        door_to_door_selected: false,
      },
      {
        name: 'Lucas Thompson',
        grade: StudentGrade.Grade6,
        age: 11,
        school_id: 2,
        route_option_id: 123,
        door_to_door_selected: false,
      },
    ],
    schools: mockSchools,
    routeOptions: mockRouteOptions,
    value: {
      123: true,
    },
    onChange: (settings) =>
      console.log('Door-to-door settings changed:', settings),
  },
};

export const NoDoorToDoorAvailable: Story = {
  args: {
    students: [
      {
        name: 'Riley Brooks',
        grade: StudentGrade.Grade10,
        age: 15,
        school_id: 3,
        route_option_id: 789,
        door_to_door_selected: false,
      },
    ],
    schools: mockSchools,
    routeOptions: mockRouteOptions,
    value: {},
    onChange: (settings) =>
      console.log('Door-to-door settings changed:', settings),
  },
};

export const MixedRoutes: Story = {
  args: {
    students: [
      {
        name: 'Zoe Martinez',
        grade: StudentGrade.Grade3,
        age: 8,
        school_id: 1,
        route_option_id: 123,
        door_to_door_selected: false,
      },
      {
        name: 'Noah Garcia',
        grade: StudentGrade.Grade7,
        age: 12,
        school_id: 2,
        route_option_id: 456,
        door_to_door_selected: false,
      },
      {
        name: 'Isabella Rodriguez',
        grade: StudentGrade.Grade11,
        age: 16,
        school_id: 3,
        route_option_id: 789,
        door_to_door_selected: false,
      },
    ],
    schools: mockSchools,
    routeOptions: mockRouteOptions,
    value: {
      123: false,
      456: true,
    },
    onChange: (settings) =>
      console.log('Door-to-door settings changed:', settings),
  },
};

export const UnnamedChildren: Story = {
  args: {
    students: [
      {
        name: '',
        grade: StudentGrade.Kindergarten,
        age: 5,
        school_id: 1,
        route_option_id: 123,
        door_to_door_selected: false,
      },
      {
        name: 'Complete Child',
        grade: StudentGrade.Grade2,
        age: 7,
        school_id: 1,
        route_option_id: 123,
        door_to_door_selected: false,
      },
    ],
    schools: mockSchools,
    routeOptions: mockRouteOptions,
    value: {},
    onChange: (settings) =>
      console.log('Door-to-door settings changed:', settings),
  },
};

export const FourStudentsMixedRoutes: Story = {
  args: {
    students: [
      // 2 students in the same route (123) with door-to-door available
      {
        name: 'Emma Wilson',
        grade: StudentGrade.Grade3,
        age: 8,
        school_id: 1,
        route_option_id: 123,
        door_to_door_selected: false,
      },
      {
        name: 'Liam Wilson',
        grade: StudentGrade.Grade1,
        age: 6,
        school_id: 1,
        route_option_id: 123,
        door_to_door_selected: false,
      },
      // 1 student in a different route (456) with door-to-door available
      {
        name: 'Sophia Chen',
        grade: StudentGrade.Grade6,
        age: 11,
        school_id: 2,
        route_option_id: 456,
        door_to_door_selected: false,
      },
      // 1 student in a route (789) with NO door-to-door available (Minyan route)
      {
        name: 'Marcus Johnson',
        grade: StudentGrade.Grade9,
        age: 14,
        school_id: 4, // Minyan school
        route_option_id: 789,
        door_to_door_selected: false,
      },
    ],
    schools: mockSchools,
    routeOptions: mockRouteOptions,
    value: {
      123: true, // Enable door-to-door for route 123 (2 children)
      456: false, // Disabled for route 456 (1 child)
    },
    onChange: (settings) =>
      console.log('Door-to-door settings changed:', settings),
  },
};

export const Empty: Story = {
  args: {
    students: [],
    schools: mockSchools,
    routeOptions: mockRouteOptions,
    value: {},
    onChange: (settings) =>
      console.log('Door-to-door settings changed:', settings),
  },
};
