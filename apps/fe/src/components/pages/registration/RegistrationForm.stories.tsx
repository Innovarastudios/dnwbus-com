import type { Meta, StoryObj } from '@storybook/react';
import { StudentDto, StudentGrade } from '@/lib/registration/interfaces';
import { RegistrationForm } from './RegistrationForm';
import type { RegistrationFormProps } from './RegistrationForm';
import type { SchoolOption } from './steps/StudentInfoStep';

const meta = {
  component: RegistrationForm,
  parameters: {
    viewport: {
      viewports: {
        mobile: {
          name: 'Mobile',
          styles: { width: '480px', height: '2000px' },
        },
      },
    },
  },
} satisfies Meta<typeof RegistrationForm>;

export default meta;

type Story = StoryObj<typeof meta>;

const mockSchools: SchoolOption[] = [
  { id: 1, name: 'Torah Day School', code: 'TDS', type: 'Elementary' },
  { id: 2, name: 'Hebrew Academy', code: 'HA', type: 'High School' },
];

const mockRouteOptionsBySchool: RegistrationFormProps['routeOptionsBySchool'] = {
  1: [
    {
      id: 1,
      name: 'Route A',
      price_units: 10000,
      price_currency: 'CAD',
      is_door_to_door_offered: false,
      door_to_door_price_per_family_units: null,
      door_to_door_price_per_student_units: null,
    },
  ],
  2: [
    {
      id: 2,
      name: 'Route B',
      price_units: 15000,
      price_currency: 'CAD',
      is_door_to_door_offered: true,
      door_to_door_price_per_family_units: 5000,
      door_to_door_price_per_student_units: 2000,
    },
  ],
};

export const Default: Story = {
  args: {
    initialData: {
      id: 1,
      prefix: 'Mr.',
      first_name: 'John',
      last_name: 'Doe',
      email: 'john@example.com',
      phone_number: '555-1234',
      address: '123 Main St',
      students: [
        {
          name: 'Jane',
          age: 10,
          grade: StudentGrade.Grade5,
          schoolId: 1,
          routeOptionId: 1,
          requestedDoorToDoor: false,
        },
      ] satisfies Omit<StudentDto, 'id' | 'registrationFormId'>[],
    },
    schools: mockSchools,
    routeOptionsBySchool: mockRouteOptionsBySchool,
  },
  render: (args) => {
    if (typeof window !== 'undefined') {
      window.fetch = () =>
        Promise.resolve(new Response(JSON.stringify({}), { status: 200 }));
    }
    return <RegistrationForm {...args} />;
  },
};
