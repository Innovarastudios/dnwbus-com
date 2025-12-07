import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Money } from 'ts-money';
import { StudentGrade } from '@/lib/registration/interfaces';
import { ChildInfo, RouteOption, SchoolOption } from '../../StudentInfoStep';
import { ChildInfoView } from './ChildInfoView';

const meta = {
  component: ChildInfoView,
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    handleChildChange: { action: 'child changed' },
    handleRemoveChild: { action: 'child removed' },
  },
} satisfies Meta<typeof ChildInfoView>;

export default meta;
type Story = StoryObj<typeof meta>;

// Mock data
const mockSchools: SchoolOption[] = [
  {
    id: 1,
    name: 'Bais Yaakov Elementary',
    code: 'BYE',
    type: 'Elementary',
    disclaimer:
      'Please ensure all students arrive 10 minutes early for proper supervision.',
  },
  {
    id: 2,
    name: 'Cheder Chabad',
    code: 'CC',
    type: 'Elementary',
  },
  {
    id: 3,
    name: 'Beis Rivkah High School',
    code: 'BRHS',
    type: 'High School',
    disclaimer: 'High school students must have completed Grade 8 to register.',
  },
  {
    id: 4,
    name: 'Yeshiva Gedolah',
    code: 'YG',
    type: 'Minyan',
  },
];

const mockRouteOptions: RouteOption[] = [
  {
    id: 1,
    name: 'Route A - North End',
    price: new Money(45000, 'CAD'), // $450.00
    is_door_to_door_offered: true,
    door_to_door_price_per_family_units: 5000, // $50.00
    door_to_door_price_per_student_units: 2500, // $25.00
  },
  {
    id: 2,
    name: 'Route B - South End',
    price: new Money(40000, 'CAD'), // $400.00
    is_door_to_door_offered: false,
    door_to_door_price_per_family_units: null,
    door_to_door_price_per_student_units: null,
  },
  {
    id: 3,
    name: 'Route C - West End',
    price: new Money(52000, 'CAD'), // $520.00
    is_door_to_door_offered: true,
    door_to_door_price_per_family_units: null,
    door_to_door_price_per_student_units: 3000, // $30.00
  },
];

const mockRouteOptionsBySchool: Record<number, RouteOption[]> = {
  1: [mockRouteOptions[0], mockRouteOptions[1]], // Bais Yaakov Elementary
  2: [mockRouteOptions[0], mockRouteOptions[2]], // Cheder Chabad
  3: [mockRouteOptions[1], mockRouteOptions[2]], // Beis Rivkah High School
  4: [mockRouteOptions[2]], // Yeshiva Gedolah
};

const mockChild: ChildInfo = {
  name: 'Sarah Cohen',
  grade: StudentGrade.Grade5,
  age: 10,
  school_id: 1,
  route_option_id: 1,
  door_to_door_selected: false,
};

export const Default: Story = {
  args: {
    length: 1,
    school: mockSchools[0],
    routeOption: mockRouteOptions[0],
    routeOptions: mockRouteOptionsBySchool[1],
    handleChildChange: fn(),
    handleRemoveChild: fn(),
    schools: mockSchools,
    routeOptionsBySchool: mockRouteOptionsBySchool,
    child: mockChild,
    idx: 0,
  },
};

export const WithDoorToDoorSelected: Story = {
  args: {
    ...Default.args,
    child: {
      ...mockChild,
      door_to_door_selected: true,
    },
  },
};

export const NoSchoolSelected: Story = {
  args: {
    ...Default.args,
    school: undefined,
    routeOption: undefined,
    routeOptions: [],
    child: {
      name: 'David Goldberg',
      grade: StudentGrade.Grade3,
      age: 8,
    },
  },
};

export const HighSchoolStudent: Story = {
  args: {
    ...Default.args,
    school: mockSchools[2], // Beis Rivkah High School
    routeOption: mockRouteOptions[1],
    routeOptions: mockRouteOptionsBySchool[3],
    child: {
      name: 'Rachel Stern',
      grade: StudentGrade.Grade10,
      age: 15,
      school_id: 3,
      route_option_id: 2,
      door_to_door_selected: false,
    },
  },
};

export const YeshivaStudent: Story = {
  args: {
    ...Default.args,
    school: mockSchools[3], // Yeshiva Gedolah
    routeOption: mockRouteOptions[2],
    routeOptions: mockRouteOptionsBySchool[4],
    child: {
      name: 'Moshe Rosen',
      grade: StudentGrade.Yeshiva,
      age: 17,
      school_id: 4,
      route_option_id: 3,
      door_to_door_selected: true,
    },
  },
};

export const MultichildScenario: Story = {
  args: {
    ...Default.args,
    length: 3,
    idx: 1,
    child: {
      name: 'Leah Miller',
      grade: StudentGrade.Grade7,
      age: 12,
      school_id: 2,
      route_option_id: 1,
      door_to_door_selected: false,
    },
    school: mockSchools[1], // Cheder Chabad
    routeOption: mockRouteOptions[0],
    routeOptions: mockRouteOptionsBySchool[2],
  },
};

export const DoorToDoorStudentFeeOnly: Story = {
  args: {
    ...Default.args,
    routeOption: mockRouteOptions[2], // Route C with only per-student fee
    routeOptions: [mockRouteOptions[2]],
    child: {
      ...mockChild,
      route_option_id: 3,
      door_to_door_selected: true,
    },
  },
};

// Interactive story with state management
const InteractiveWrapper = () => {
  const [child, setChild] = useState<ChildInfo>({
    name: 'Test Student',
    grade: StudentGrade.Grade3,
    age: 8,
  });

  const school = mockSchools.find((s) => s.id === child.school_id);
  const routeOptions = child.school_id
    ? mockRouteOptionsBySchool[child.school_id]
    : [];
  const routeOption = routeOptions.find((r) => r.id === child.route_option_id);

  const handleChildChange = (idx: number, updates: Partial<ChildInfo>) => {
    setChild((prev) => ({ ...prev, ...updates }));
  };

  return (
    <ChildInfoView
      length={1}
      school={school}
      routeOption={routeOption}
      routeOptions={routeOptions}
      handleChildChange={handleChildChange}
      handleRemoveChild={fn()}
      schools={mockSchools}
      routeOptionsBySchool={mockRouteOptionsBySchool}
      child={child}
      idx={0}
    />
  );
};

export const RouteOptionSelectionInteraction: Story = {
  render: () => <InteractiveWrapper />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    // Initially, should show the empty state
    const emptyState = canvas.getByText('No route options available yet');
    expect(emptyState).toBeInTheDocument();

    // Select a school
    const schoolSelect = canvas.getByLabelText('School');
    await userEvent.click(schoolSelect);

    // Select the first school from dropdown (Mantine renders dropdowns in a portal)
    const schoolOption = await body.findByText('Bais Yaakov Elementary');
    await userEvent.click(schoolOption);

    // Wait for state update
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Empty state should be gone, route options should appear
    expect(
      canvas.queryByText('No route options available yet'),
    ).not.toBeInTheDocument();

    // Find route options
    const routeA = canvas.getByText('Route A - North End');
    expect(routeA).toBeInTheDocument();

    // Click on Route A
    const routeACard = routeA.closest('[role="radio"]');
    await userEvent.click(routeACard);

    // Wait for state update
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Route A should be selected
    expect(routeACard).toHaveAttribute('data-checked', 'true');

    // Click on Route B
    const routeB = canvas.getByText('Route B - South End');
    const routeBCard = routeB.closest('[role="radio"]');
    await userEvent.click(routeBCard);

    // Wait for state update
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Route B should be selected, Route A should not
    expect(routeBCard).toHaveAttribute('data-checked', 'true');
    expect(routeACard).toHaveAttribute('data-checked', 'false');
  },
};
