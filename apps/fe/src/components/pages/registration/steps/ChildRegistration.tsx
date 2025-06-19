import React from 'react';
import { TbInfoCircle } from 'react-icons/tb';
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
  TextInput,
  Textarea,
  Title,
} from '@mantine/core';
import { StudentGrade } from '@/lib/registration/interfaces';
import { ChildInfo, RouteOption, SchoolOption } from './StudentInfoStep';

export interface ChildRegistrationProps {
  childNumber: number;
  childInfo: ChildInfo;
  schools: SchoolOption[];
  routeOptions: RouteOption[];
  parentAddress?: string;
  onChildChange: (child: Partial<ChildInfo>) => void;
  onRemove?: () => void;
  showRemoveButton?: boolean;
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

export function ChildRegistration({
  childNumber,
  childInfo,
  schools,
  routeOptions,
  parentAddress,
  onChildChange,
  onRemove,
  showRemoveButton = true,
}: ChildRegistrationProps) {
  const school = schools.find((s) => s.id === childInfo.school_id);
  const routeOption = routeOptions?.find(
    (r) => r.id === childInfo.route_option_id,
  );

  // Group schools by type for the select
  const schoolsByType = schools.reduce((acc, school) => {
    if (!acc[school.type]) {
      acc[school.type] = [];
    }
    acc[school.type].push(school);
    return acc;
  }, {} as Record<string, SchoolOption[]>);

  return (
    <Box
      p="md"
      style={{ border: '1px solid #eee', borderRadius: 8 }}
    >
      <Group justify="space-between" mb="xs">
        <Title order={3}>Child {childNumber}</Title>
        {showRemoveButton && onRemove && (
          <Button
            color="red"
            size="xs"
            onClick={onRemove}
          >
            Remove
          </Button>
        )}
      </Group>
      <Group grow>
        <TextInput
          label="Name"
          placeholder="Enter child's name"
          value={childInfo.name}
          onChange={(e) =>
            onChildChange({ name: e.target.value })
          }
          required
        />
        <Select
          label="Grade"
          placeholder="Select grade"
          value={childInfo.grade}
          onChange={(grade) =>
            onChildChange({ grade: grade as StudentGrade })
          }
          data={[
            { value: 'Kindergarten', label: 'Kindergarten' },
            ...Array.from({ length: 12 }, (_, i) => ({
              value: String(i + 1),
              label: `Grade ${i + 1}`,
            })),
            { value: 'Yeshiva', label: 'Yeshiva' },
          ]}
          required
        />
        <NumberInput
          label="Age"
          placeholder="Enter age"
          value={childInfo.age}
          onChange={(val) => onChildChange({ age: Number(val) })}
          min={3}
          max={21}
          required
        />
      </Group>
      <Group grow mt="xs">
        <Select
          label="School"
          placeholder="Select school"
          value={school ? formatSchool(school) : ''}
          onChange={(formattedSchool) => {
            const selectedSchool = schools.find(
              (s) => formatSchool(s) === formattedSchool,
            );
            const initialRouteOptionId = selectedSchool
              ? routeOptions.find(r => r.id)?.id
              : undefined;
            onChildChange({
              school_id: selectedSchool?.id,
              route_option_id: initialRouteOptionId,
            });
          }}
          data={[
            {
              group: 'Elementary',
              items: (schoolsByType['Elementary'] || []).map(formatSchool),
            },
            {
              group: 'High School',
              items: (schoolsByType['High School'] || []).map(formatSchool),
            },
            {
              group: 'Minyan',
              items: (schoolsByType['Minyan'] || []).map(formatSchool),
            },
          ]}
          required
        />
        <Select
          label="Route Option"
          placeholder={
            childInfo.school_id
              ? 'Select route option'
              : 'Select school first'
          }
          value={routeOption ? formatRouteOption(routeOption) : ''}
          onChange={(formattedRouteOption) => {
            const selectedRouteOption = routeOptions?.find(
              (r) => formatRouteOption(r) === formattedRouteOption,
            );
            onChildChange({
              route_option_id: selectedRouteOption?.id,
              // Reset door-to-door selection when route changes
              door_to_door_selected: false,
              door_to_door_address: '',
              door_to_door_use_different_address: false,
              door_to_door_special_instructions: '',
            });
          }}
          disabled={!routeOptions}
          data={routeOptions?.map(formatRouteOption)}
          required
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
          data-testid="door-to-door-section"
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
              checked={childInfo.door_to_door_selected || false}
              onChange={(event) => {
                const checked = event.currentTarget.checked;
                onChildChange({
                  door_to_door_selected: checked,
                  // Set default address to parent address when checking
                  ...(checked && parentAddress ? {
                    door_to_door_address: childInfo.door_to_door_address || parentAddress,
                  } : {}),
                  // Clear address fields if unchecking
                  ...(!checked ? {
                    door_to_door_address: '',
                    door_to_door_use_different_address: false,
                    door_to_door_special_instructions: '',
                  } : {}),
                });
              }}
              data-testid="door-to-door-checkbox"
            />

            {/* Address fields - show when checkbox is selected */}
            {childInfo.door_to_door_selected && (
              <Stack gap="sm" mt="sm">
                <Stack gap="xs">
                  <Checkbox
                    label="Use a different address for door-to-door service"
                    checked={childInfo.door_to_door_use_different_address || false}
                    onChange={(event) =>
                      onChildChange({
                        door_to_door_use_different_address: event.currentTarget.checked,
                        // Reset to parent address if unchecking
                        ...(!event.currentTarget.checked && parentAddress ? {
                          door_to_door_address: parentAddress,
                        } : {}),
                      })
                    }
                    data-testid="different-address-checkbox"
                  />
                  <TextInput
                    label="Door-to-Door Address"
                    placeholder="Enter pickup/drop-off address"
                    value={childInfo.door_to_door_address || ''}
                    onChange={(event) =>
                      onChildChange({
                        door_to_door_address: event.currentTarget.value,
                      })
                    }
                    disabled={!childInfo.door_to_door_use_different_address}
                    required
                    data-testid="door-to-door-address"
                    description={childInfo.door_to_door_use_different_address 
                      ? "E.g., Grandparent's house, daycare, etc." 
                      : "Using parent's residential address"}
                  />
                </Stack>
                
                <Textarea
                  label="Special Instructions"
                  placeholder="Any special instructions for pickup/drop-off (optional)"
                  value={childInfo.door_to_door_special_instructions || ''}
                  onChange={(event) =>
                    onChildChange({
                      door_to_door_special_instructions: event.currentTarget.value,
                    })
                  }
                  data-testid="door-to-door-instructions"
                  minRows={2}
                  description="E.g., Blue house with white fence, Ring doorbell twice, etc."
                />
              </Stack>
            )}
          </Stack>
        </Box>
      )}
    </Box>
  );
}