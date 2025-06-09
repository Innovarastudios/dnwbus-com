import React, { Dispatch, SetStateAction } from 'react';
import { Money } from 'ts-money';
import {
  Box,
  Button,
  Group,
  Select,
  Stack,
  TextInput,
  Title,
} from '@mantine/core';

export interface ChildInfo {
  name: string;
  grade: string;
  age: string;
  school_id: string;
  route_option_id: string;
}

export interface SchoolOption {
  id: string;
  name: string;
  code: string;
}

export interface RouteOption {
  id: string;
  name: string;
  price: Money;
}

function formatRouteOption(routeOption: RouteOption) {
  return `${routeOption.name} (${routeOption.price.getCurrencyInfo().symbol_native}${routeOption.price.toString()})`;
}

function formatSchool(school: SchoolOption) {
  return `${school.name} (${school.code})`;
}

interface ChildInfoStepProps {
  value: ChildInfo[];
  onChange: Dispatch<SetStateAction<ChildInfo[]>>;
  schools: SchoolOption[];
  routeOptionsBySchool: Record<string, RouteOption[]>;
}

export function ChildInfoStep({
  value,
  onChange,
  schools,
  routeOptionsBySchool,
}: ChildInfoStepProps) {
  const handleChildChange = (idx: number, child: Partial<ChildInfo>) => {
    onChange((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, ...child } : c)),
    );
  };

  const handleAddChild = () => {
    onChange((prev) => [
      ...prev,
      { name: '', grade: '', age: '', school_id: '', route_option_id: '' },
    ]);
  };

  const handleRemoveChild = (idx: number) => {
    onChange((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <Stack>
      {value.map((child, idx) => {
        const routeOptions = routeOptionsBySchool[child.school_id];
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
                  handleChildChange(idx, { grade: grade || '' })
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
              <TextInput
                label="Age"
                placeholder="Enter age"
                value={child.age}
                onChange={(e) =>
                  handleChildChange(idx, { age: e.target.value })
                }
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
                  handleChildChange(idx, {
                    school_id: school?.id || '',
                    route_option_id: '',
                  });
                }}
                data={schools.map(formatSchool)}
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
                    route_option_id: routeOption?.id || '',
                  });
                }}
                disabled={!routeOptions}
                data={routeOptions?.map(formatRouteOption)}
              />
            </Group>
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
