import React from 'react';
import { TbBus, TbUser, TbHome } from 'react-icons/tb';
import {
  Stack,
  Paper,
  Group,
  Text,
  Avatar,
  Switch,
  Badge,
  Box,
  Divider
} from '@mantine/core';
import { ChildInfo, RouteOption, SchoolOption } from '../StudentInfoStep/StudentInfoStep';
import { Money } from 'ts-money';

export interface DoorToDoorSettings {
  [routeId: number]: boolean;
}

export interface DoorToDoorStepProps {
  students: ChildInfo[];
  schools: SchoolOption[];
  routeOptions: RouteOption[];
  value: DoorToDoorSettings;
  onChange: (settings: DoorToDoorSettings) => void;
}

interface RouteGroup {
  routeOption: RouteOption;
  students: Array<ChildInfo & { school?: SchoolOption }>;
}

export function DoorToDoorStep({
  students,
  schools,
  routeOptions,
  value,
  onChange
}: DoorToDoorStepProps) {
  // Group children by route - only include routes that have students assigned
  const routeGroups: RouteGroup[] = React.useMemo(() => {
    const groups: { [key: number]: RouteGroup } = {};

    students.forEach(child => {
      if (child.route_option_id) {
        let routeOption: RouteOption | undefined;
        for (const route of routeOptions) {
          if (route.id === child.route_option_id) {
            routeOption = route;
            break;
          }
        }

        if (routeOption) {
          if (!groups[routeOption.id]) {
            groups[routeOption.id] = {
              routeOption,
              students: []
            };
          }

          let school: SchoolOption | undefined;
          for (const s of schools) {
            if (s.id === child.school_id) {
              school = s;
              break;
            }
          }

          groups[routeOption.id].students.push({ ...child, school });
        }
      }
    });

    const result: RouteGroup[] = [];
    for (const key in groups) {
      result.push(groups[key]);
    }
    return result;
  }, [students, schools, routeOptions]);

  const handleDoorToDoorToggle = (routeId: number, checked: boolean) => {
    onChange({
      ...value,
      [routeId]: checked
    });
  };

  const formatPrice = (price: Money | number) => {
    if (price instanceof Money) {
      return `$${price.toString()}`;
    }
    return `$${price}`;
  };

  const getDoorToDoorPrice = (routeOption: RouteOption) => {
    if (routeOption.door_to_door_price_per_student_units) {
      return routeOption.door_to_door_price_per_student_units;
    }
    return 50; // fallback
  };

  const calculateDoorToDoorCost = (group: RouteGroup) => {
    const basePrice = getDoorToDoorPrice(group.routeOption);
    const additionalChildren = Math.max(0, group.students.length - 1);
    const discountedPrice = basePrice * 0.3; // 70% discount for additional children

    return basePrice + (additionalChildren * discountedPrice);
  };

  const getTotalDoorToDoorCost = () => {
    return routeGroups
      .filter(group => group.routeOption.is_door_to_door_offered && value[group.routeOption.id])
      .reduce((total, group) => total + calculateDoorToDoorCost(group), 0);
  };

  // Filter only routes that offer door-to-door service
  const doorToDoorRoutes = routeGroups.filter(group => group.routeOption.is_door_to_door_offered);

  if (doorToDoorRoutes.length === 0) {
    return (
      <Paper shadow="sm" p="xl" radius="md">
        <Stack gap="md" align="center">
          <Avatar size="xl" color="gray" variant="light">
            <TbHome size={32} />
          </Avatar>
          <Text size="lg" fw={500} ta="center" c="dimmed">
            No door-to-door service available for your selected routes
          </Text>
        </Stack>
      </Paper>
    );
  }

  return (
    <Stack gap="lg">
      {/* Header */}
      <Paper shadow="sm" p="md" radius="md" bg="blue.0">
        <Group gap="md">
          <Avatar size="lg" color="blue" variant="light">
            <TbHome size={24} />
          </Avatar>
          <Box>
            <Text size="lg" fw={600} c="dark">
              Door-to-Door Service
            </Text>
            <Text size="sm" c="dimmed">
              Add convenient pickup and drop-off at your home address
            </Text>
          </Box>
        </Group>
      </Paper>

      {/* Route Options */}
      {doorToDoorRoutes.map((group) => (
        <Paper key={group.routeOption.id} shadow="sm" p="md" radius="md">
          <Stack gap="md">
            {/* Route Header with Toggle */}
            <Group justify="space-between" align="flex-start">
              <Group gap="md" align="flex-start">
                <Avatar size="lg" color="schoolBusYellow" variant="light">
                  <TbBus size={24} />
                </Avatar>
                <Box>
                  <Text size="lg" fw={600} c="dark">
                    {group.routeOption.name}
                  </Text>
                  <Text size="sm" c="dimmed" mb="xs">
                    Door-to-door service for this route
                  </Text>
                  <Badge size="sm" color="green" variant="light">
                    Available
                  </Badge>
                </Box>
              </Group>
              <Switch
                size="lg"
                color="green"
                checked={!!value[group.routeOption.id]}
                onChange={(event) =>
                  handleDoorToDoorToggle(group.routeOption.id, event.currentTarget.checked)
                }
                label="Enable"
                labelPosition="left"
              />
            </Group>

            {/* Children on this route */}
            <Box>
              <Text size="sm" fw={500} c="dark" mb="xs">
                Children on this route ({group.students.length}):
              </Text>
              <Group gap="xs">
                {group.students.map((child, idx) => (
                  <Badge key={idx} size="md" variant="outline" color="blue">
                    {child.name || 'Unnamed Child'}
                  </Badge>
                ))}
              </Group>
            </Box>

            <Divider />

            {/* Pricing Breakdown */}
            <Stack gap="xs">
              <Text size="sm" fw={500} c="dark">
                Door-to-Door Pricing:
              </Text>

              <Paper bg="gray.0" p="sm" radius="md">
                <Group justify="space-between">
                  <Text size="sm">
                    First child: {group.students[0]?.name || 'Child 1'}
                  </Text>
                  <Text size="sm" fw={600}>
                    ${getDoorToDoorPrice(group.routeOption)}
                  </Text>
                </Group>
              </Paper>

              {group.students.length > 1 && (
                <Paper bg="green.0" p="sm" radius="md">
                  <Group justify="space-between">
                    <Text size="sm">
                      Additional {group.students.length - 1} child{group.students.length > 2 ? 'ren' : ''} (70% discount)
                    </Text>
                    <Text size="sm" fw={600}>
                      ${(getDoorToDoorPrice(group.routeOption) * 0.3 * (group.students.length - 1)).toFixed(0)}
                    </Text>
                  </Group>
                </Paper>
              )}

              <Paper bg="blue.1" p="sm" radius="md">
                <Group justify="space-between">
                  <Text size="sm" fw={700}>
                    Total for this route:
                  </Text>
                  <Text size="sm" fw={700}>
                    ${calculateDoorToDoorCost(group).toFixed(0)}
                  </Text>
                </Group>
              </Paper>
            </Stack>
          </Stack>
        </Paper>
      ))}

      {/* Total Summary */}
      {getTotalDoorToDoorCost() > 0 && (
        <Paper shadow="md" p="md" radius="md" bg="green.1">
          <Group justify="space-between" align="center">
            <Box>
              <Text size="lg" fw={700} c="dark">
                Total Door-to-Door Service
              </Text>
              <Text size="sm" c="dimmed">
                Monthly additional cost
              </Text>
            </Box>
            <Text size="xl" fw={700} c="green.8">
              ${getTotalDoorToDoorCost().toFixed(0)}
            </Text>
          </Group>
        </Paper>
      )}
    </Stack>
  );
} 