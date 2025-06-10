import React, { Dispatch, SetStateAction } from 'react';
import { groupBy } from 'lodash-es';
import { TbInfoCircle } from 'react-icons/tb';
import { Money } from 'ts-money';
import {
  Alert,
  Box,
  Button,
  Group,
  NumberInput,
  Select,
  Stack,
  TextInput,
  Title,
} from '@mantine/core';
import { StudentGrade } from '@/lib/registration/interfaces';

export interface ChildInfo {
  name: string;
  grade?: StudentGrade;
  age?: number;
  school_id?: number;
  route_option_id?: number;
}

export interface SchoolOption {
  id: number;
  name: string;
  code: string;
  type: string;
  disclaimer?: string;
}

export interface RouteOption {
  id: number;
  name: string;
  price: Money;
}

function formatRouteOption(routeOption: RouteOption) {
  return `${routeOption.name} (${routeOption.price.getCurrencyInfo().symbol_native}${routeOption.price.toString()})`;
}

function formatSchool(school: SchoolOption) {
  return `${school.name} (${school.code})`;
}

interface StudentInfoStepProps {
  value: ChildInfo[];
  onChange: Dispatch<SetStateAction<ChildInfo[]>>;
  schools: SchoolOption[];
  routeOptionsBySchool: Record<number, RouteOption[]>;
}

export function StudentInfoStep({
  value,
  onChange,
  schools,
  routeOptionsBySchool,
}: StudentInfoStepProps) {
  const handleChildChange = (idx: number, child: Partial<ChildInfo>) => {
    onChange((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, ...child } : c)),
    );
  };

  const handleAddChild = () => {
    onChange((prev) => [...prev, { name: '' }]);
  };

  const handleRemoveChild = (idx: number) => {
    onChange((prev) => prev.filter((_, i) => i !== idx));
  };

  const schoolsByType = groupBy(schools, 'type');

  return (
    <Stack>
      {value.map((child, idx) => {
        const routeOptions = child.school_id
          ? routeOptionsBySchool[child.school_id]
          : [];
        const school = schools.find((s) => s.id === child.school_id);
        const routeOption = routeOptions?.find(
          (r) => r.id === child.route_option_id,
        );

        return (
          <Box
            key={idx}
            p="md"
            style={{ border: '1px solid #eee', borderRadius: 8 }}
          >
            <Group justify="space-between" mb="xs">
              <Title order={3}>Child {idx + 1}</Title>
              {value.length > 1 && (
                <Button
                  color="red"
                  size="xs"
                  onClick={() => handleRemoveChild(idx)}
                >
                  Remove
                </Button>
              )}
            </Group>
            <Group grow>
              <TextInput
                label="Name"
                placeholder="Enter child's name"
                value={child.name}
                onChange={(e) =>
                  handleChildChange(idx, { name: e.target.value })
                }
              />
              <Select
                label="Grade"
                placeholder="Select grade"
                value={child.grade}
                onChange={(grade) =>
                  handleChildChange(idx, { grade: grade as StudentGrade })
                }
                data={[
                  { value: 'Kindergarten', label: 'Kindergarten' },
                  ...Array.from({ length: 12 }, (_, i) => ({
                    value: String(i + 1),
                    label: `Grade ${i + 1}`,
                  })),
                  { value: 'Yeshiva', label: 'Yeshiva' },
                ]}
              />
              <NumberInput
                label="Age"
                placeholder="Enter age"
                value={child.age}
                onChange={(val) => handleChildChange(idx, { age: Number(val) })}
              />
            </Group>
            <Group grow mt="xs">
              <Select
                label="School"
                placeholder="Select school"
                value={school ? formatSchool(school) : ''}
                onChange={(formattedSchool) => {
                  const school = schools.find(
                    (s) => formatSchool(s) === formattedSchool,
                  );
                  const initialRouteOptionId = school
                    ? routeOptionsBySchool[school.id][0].id
                    : undefined;
                  handleChildChange(idx, {
                    school_id: school?.id,
                    route_option_id: initialRouteOptionId,
                  });
                }}
                data={[
                  {
                    group: 'Elementary',
                    items: schoolsByType['Elementary'].map(formatSchool),
                  },
                  {
                    group: 'High School',
                    items: schoolsByType['High School'].map(formatSchool),
                  },
                  {
                    group: 'Minyan',
                    items: schoolsByType['Minyan'].map(formatSchool),
                  },
                ]}
              />
              <Select
                label="Route Option"
                placeholder={
                  child.school_id
                    ? 'Select route option'
                    : 'Select school first'
                }
                value={routeOption ? formatRouteOption(routeOption) : ''}
                onChange={(formattedRouteOption) => {
                  const routeOption = routeOptions?.find(
                    (r) => formatRouteOption(r) === formattedRouteOption,
                  );
                  handleChildChange(idx, {
                    route_option_id: routeOption?.id,
                  });
                }}
                disabled={!routeOptions}
                data={routeOptions?.map(formatRouteOption)}
              />
            </Group>
            {school?.disclaimer && (
              <Alert
                variant="light"
                color="blue"
                title="Disclaimer"
                mt="sm"
                icon={<TbInfoCircle />}
              >
                {school.disclaimer}
              </Alert>
            )}
          </Box>
        );
      })}
      <Button
        onClick={handleAddChild}
        variant="outline"
        color="schoolBusYellow"
      >
        Add another child
      </Button>
    </Stack>
  );
}
