import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Money } from 'ts-money';
import { StudentGrade } from '@/lib/registration/interfaces';
import { ChildRegistration } from './ChildRegistration';
import { ChildInfo, RouteOption, SchoolOption } from './StudentInfoStep';

const meta = {
  title: 'Registration/ChildRegistration',
  component: ChildRegistration,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ChildRegistration>;

export default meta;
type Story = StoryObj<typeof meta>;

const schools: SchoolOption[] = [
  { id: 1, name: 'BCM Elementary', code: 'BCM', type: 'Elementary' },
  { id: 2, name: 'BYES Elementary', code: 'BYES', type: 'Elementary' },
  { id: 3, name: 'TBY High School', code: 'TBY', type: 'High School' },
  { id: 4, name: 'BCH High School', code: 'BCH', type: 'High School' },
  { id: 5, name: 'Minyan Darchei', code: 'MD', type: 'Minyan' },
  { id: 6, name: 'Minyan South', code: 'MS', type: 'Minyan' },
];

const routeOptionsWithDoorToDoor: RouteOption[] = [
  {
    id: 1,
    name: 'BCM North',
    price: Money.fromDecimal(1500, 'USD'),
    is_door_to_door_offered: true,
    door_to_door_price_per_family_units: 70000, // $700
    door_to_door_price_per_student_units: 7500,  // $75
  },
  {
    id: 2,
    name: 'BCM South',
    price: Money.fromDecimal(1500, 'USD'),
    is_door_to_door_offered: true,
    door_to_door_price_per_family_units: 70000,
    door_to_door_price_per_student_units: 7500,
  },
];

const routeOptionsWithoutDoorToDoor: RouteOption[] = [
  {
    id: 3,
    name: 'Minyan Route',
    price: Money.fromDecimal(1195, 'USD'),
    is_door_to_door_offered: false,
    door_to_door_price_per_family_units: null,
    door_to_door_price_per_student_units: null,
  },
];

const defaultChild: ChildInfo = {
  name: '',
  grade: undefined,
  age: undefined,
  school_id: undefined,
  route_option_id: undefined,
  door_to_door_selected: false,
  door_to_door_address: '',
  door_to_door_use_different_address: false,
  door_to_door_special_instructions: '',
};

export const Empty: Story = {
  args: {
    childNumber: 1,
    childInfo: defaultChild,
    schools,
    routeOptions: [],
    parentAddress: '456 Maple Avenue, Spring Valley, NY 10977',
    onChildChange: (changes) => console.log('Changes:', changes),
    showRemoveButton: false,
  },
};

export const WithSchoolSelected: Story = {
  args: {
    childNumber: 1,
    childInfo: {
      ...defaultChild,
      name: 'John Doe',
      grade: StudentGrade.Grade5,
      age: 10,
      school_id: 1,
    },
    schools,
    routeOptions: routeOptionsWithDoorToDoor,
    parentAddress: '456 Maple Avenue, Spring Valley, NY 10977',
    onChildChange: (changes) => console.log('Changes:', changes),
  },
};

export const WithDoorToDoorRoute: Story = {
  args: {
    childNumber: 2,
    childInfo: {
      ...defaultChild,
      name: 'Jane Doe',
      grade: StudentGrade.Grade3,
      age: 8,
      school_id: 1,
      route_option_id: 1,
    },
    schools,
    routeOptions: routeOptionsWithDoorToDoor,
    parentAddress: '456 Maple Avenue, Spring Valley, NY 10977',
    onChildChange: (changes) => console.log('Changes:', changes),
  },
};

export const DoorToDoorSelected: Story = {
  args: {
    childNumber: 1,
    childInfo: {
      name: 'Sam Smith',
      grade: StudentGrade.Grade7,
      age: 12,
      school_id: 2,
      route_option_id: 2,
      door_to_door_selected: true,
      door_to_door_address: '456 Maple Avenue, Spring Valley, NY 10977',
      door_to_door_use_different_address: false,
      door_to_door_special_instructions: 'Blue house with white fence',
    },
    schools,
    routeOptions: routeOptionsWithDoorToDoor,
    parentAddress: '456 Maple Avenue, Spring Valley, NY 10977',
    onChildChange: (changes) => console.log('Changes:', changes),
  },
};

export const DoorToDoorDifferentAddress: Story = {
  args: {
    childNumber: 1,
    childInfo: {
      name: 'Emily Johnson',
      grade: StudentGrade.Grade4,
      age: 9,
      school_id: 1,
      route_option_id: 1,
      door_to_door_selected: true,
      door_to_door_address: '789 Oak Street, Monsey, NY 10952',
      door_to_door_use_different_address: true,
      door_to_door_special_instructions: 'Grandma\'s house - yellow door, ring doorbell twice',
    },
    schools,
    routeOptions: routeOptionsWithDoorToDoor,
    parentAddress: '456 Maple Avenue, Spring Valley, NY 10977',
    onChildChange: (changes) => console.log('Changes:', changes),
  },
};

export const MinyanRoute: Story = {
  args: {
    childNumber: 1,
    childInfo: {
      ...defaultChild,
      name: 'David Cohen',
      grade: StudentGrade.Yeshiva,
      age: 17,
      school_id: 5,
      route_option_id: 3,
    },
    schools,
    routeOptions: routeOptionsWithoutDoorToDoor,
    parentAddress: '456 Maple Avenue, Spring Valley, NY 10977',
    onChildChange: (changes) => console.log('Changes:', changes),
  },
};

export const WithSchoolDisclaimer: Story = {
  args: {
    childNumber: 1,
    childInfo: {
      ...defaultChild,
      name: 'Rachel Green',
      grade: StudentGrade.Grade9,
      age: 14,
      school_id: 3,
      route_option_id: 1,
    },
    schools: schools.map(s => s.id === 3 ? {
      ...s,
      disclaimer: 'High school students must maintain a B average to qualify for bus service.',
    } : s),
    routeOptions: routeOptionsWithDoorToDoor,
    parentAddress: '456 Maple Avenue, Spring Valley, NY 10977',
    onChildChange: (changes) => console.log('Changes:', changes),
  },
};

export const Interactive: Story = {
  args: {
    childNumber: 1,
    childInfo: defaultChild,
    schools,
    routeOptions: [],
    parentAddress: '456 Maple Avenue, Spring Valley, NY 10977',
    onChildChange: (changes) => console.log('Changes:', changes),
    showRemoveButton: true,
    onRemove: () => console.log('Remove clicked'),
  },
  render: function Render(args) {
    const [childInfo, setChildInfo] = React.useState(args.childInfo);
    const [routeOptions, setRouteOptions] = React.useState<RouteOption[]>([]);

    const handleChildChange = (changes: Partial<ChildInfo>) => {
      console.log('Changes:', changes);
      setChildInfo(prev => ({ ...prev, ...changes }));
      
      // Update route options based on school selection
      if (changes.school_id) {
        const school = args.schools.find(s => s.id === changes.school_id);
        if (school?.type === 'Minyan') {
          setRouteOptions(routeOptionsWithoutDoorToDoor);
        } else {
          setRouteOptions(routeOptionsWithDoorToDoor);
        }
      }
    };

    return (
      <ChildRegistration
        {...args}
        childInfo={childInfo}
        routeOptions={routeOptions}
        onChildChange={handleChildChange}
      />
    );
  },
};