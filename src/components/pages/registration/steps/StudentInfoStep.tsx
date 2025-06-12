import React, { Dispatch, SetStateAction } from 'react';
import { groupBy } from 'lodash-es';
import { TbInfoCircle } from 'react-icons/tb';
import { Money } from 'ts-money';
import {
  Alert,
  Badge,
  Box,
  Button,
  Checkbox,
  Group,
  NumberInput,
  Select,
  Stack,
  Text,
  Textarea,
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
  door_to_door_selected?: boolean;
  door_to_door_pickup_address?: string;
  door_to_door_special_instructions?: string;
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
  is_door_to_door_offered: boolean;
  door_to_door_price_per_family_units: number | null;
  door_to_door_price_per_student_units: number | null;
}

function formatRouteOption(routeOption: RouteOption) {
  const basePrice = `${routeOption.price.getCurrencyInfo().symbol_native}${routeOption.price.toString()}`;
  const doorToDoorIndicator = routeOption.is_door_to_door_offered
    ? ' [Door-to-Door Available]'
    : '';
  return `${routeOption.name} (${basePrice}${doorToDoorIndicator})`;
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

            {/* Door-to-Door Service Options */}
            {routeOption?.is_door_to_door_offered && (
              <Box
                mt="md"
                p="sm"
                style={{ backgroundColor: '#f8f9fa', borderRadius: 4 }}
              >
                <Stack gap="xs">
                  <Group>
                    <Badge color="green" variant="light">
                      Door-to-Door Available
                    </Badge>
                    <Text size="sm" c="dimmed">
                      Additional service for convenient pickup and drop-off
                    </Text>
                  </Group>

                  {(routeOption.door_to_door_price_per_family_units ||
                    routeOption.door_to_door_price_per_student_units) && (
                    <Text size="sm" fw={500}>
                      Additional Fees:
                      {routeOption.door_to_door_price_per_family_units && (
                        <>
                          {' '}
                          +$
                          {(
                            routeOption.door_to_door_price_per_family_units /
                            100
                          ).toFixed(2)}
                          /family
                        </>
                      )}
                      {routeOption.door_to_door_price_per_family_units &&
                        routeOption.door_to_door_price_per_student_units &&
                        ', '}
                      {routeOption.door_to_door_price_per_student_units && (
                        <>
                          {' '}
                          +$
                          {(
                            routeOption.door_to_door_price_per_student_units /
                            100
                          ).toFixed(2)}
                          /student
                        </>
                      )}
                    </Text>
                  )}

                  <Checkbox
                    label="Request Door-to-Door Service"
                    checked={child.door_to_door_selected || false}
                    onChange={(event) =>
                      handleChildChange(idx, {
                        door_to_door_selected: event.currentTarget.checked,
                        // Clear fields when unchecked
                        ...(!event.currentTarget.checked && {
                          door_to_door_pickup_address: '',
                          door_to_door_special_instructions: '',
                        }),
                      })
                    }
                  />

                  {child.door_to_door_selected && (
                    <Stack gap="xs">
                      <TextInput
                        label="Pickup Address"
                        placeholder="Enter the address where your child should be picked up"
                        value={child.door_to_door_pickup_address || ''}
                        onChange={(e) =>
                          handleChildChange(idx, {
                            door_to_door_pickup_address: e.target.value,
                          })
                        }
                        required
                      />
                      <Textarea
                        label="Special Instructions (Optional)"
                        placeholder="Any special instructions for pickup/drop-off (e.g., apartment number, contact info, etc.)"
                        value={child.door_to_door_special_instructions || ''}
                        onChange={(e) =>
                          handleChildChange(idx, {
                            door_to_door_special_instructions: e.target.value,
                          })
                        }
                        rows={3}
                      />
                    </Stack>
                  )}
                </Stack>
              </Box>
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
