import React from 'react';
import { TbBus, TbHome, TbInfoCircle } from 'react-icons/tb';
import { Money } from 'ts-money';
import {
  Alert,
  Avatar,
  Badge,
  Box,
  Divider,
  Group,
  Paper,
  Stack,
  Switch,
  Text,
} from '@mantine/core';
import { MoneyView } from '@/components/MoneyView';
import {
  ChildInfo,
  RouteOption,
  SchoolOption,
} from '../StudentInfoStep/StudentInfoStep';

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

function doorToDoorFromRouteOption(routeOption: RouteOption) {
  const isDoorToDoorOffered = routeOption.is_door_to_door_offered;

  if (!isDoorToDoorOffered) {
    return {
      isOffered: false,
    };
  }

  const dtdPerFamily = new Money(
    routeOption.door_to_door_price_per_family_units ?? 0,
    'CAD',
  );
  const dtdPerStudent = new Money(
    routeOption.door_to_door_price_per_student_units ?? 0,
    'CAD',
  );

  return {
    isOffered: true,
    basePrice: dtdPerFamily.add(dtdPerStudent),
    pricePerAdditionalStudent: dtdPerStudent,
  };
}

function calculateTotalCostPerGroup(group: RouteGroup) {
  const { basePrice, pricePerAdditionalStudent } = doorToDoorFromRouteOption(
    group.routeOption,
  );

  return basePrice!.add(
    pricePerAdditionalStudent!.multiply(
      group.students.length - 1, // First child is included in base price
    ),
  );
}

export function DoorToDoorStep({
  students,
  schools,
  routeOptions,
  value,
  onChange,
}: DoorToDoorStepProps) {
  // Group children by route - only include routes that have students assigned
  const routeGroups: RouteGroup[] = React.useMemo(() => {
    const groups: { [key: number]: RouteGroup } = {};

    (students || []).forEach((child) => {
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
              students: [],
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
      [routeId]: checked,
    });
  };

  // Check if a route serves Minyan schools
  const isMinyanRoute = (group: RouteGroup) => {
    return group.students.some((student) => {
      const school = schools.find((s) => s.id === student.school_id);
      return school?.type === 'Minyan';
    });
  };

  // Separate routes by door-to-door availability
  const availableRoutes = routeGroups.filter(
    (group) => group.routeOption.is_door_to_door_offered,
  );
  const unavailableRoutes = routeGroups.filter(
    (group) => !group.routeOption.is_door_to_door_offered,
  );

  const totalDoorToDoorCost = (availableRoutes || [])
    .filter((group) => value[group.routeOption.id])
    .reduce(
      (total, group) => total.add(calculateTotalCostPerGroup(group)),
      new Money(0, 'CAD'),
    );

  if (routeGroups.length === 0) {
    return (
      <Paper shadow="sm" p="xl" radius="md">
        <Stack gap="md" align="center">
          <Avatar size="xl" color="gray" variant="light">
            <TbHome size={32} />
          </Avatar>
          <Text size="lg" fw={500} ta="center" c="dimmed">
            No routes selected
          </Text>
        </Stack>
      </Paper>
    );
  }

  return (
    <Stack gap="lg">
      {/* Header */}
      <Paper shadow="sm" p="md" radius="md" bg="schoolBusYellow.0">
        <Group gap="md">
          <Avatar size="lg" color="schoolBusYellow" variant="light">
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

      {/* Available Routes */}
      {availableRoutes.map((group) => {
        const { basePrice, pricePerAdditionalStudent } =
          doorToDoorFromRouteOption(group.routeOption);

        return (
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
                    <Badge size="sm" color="schoolBusYellow" variant="light">
                      Available
                    </Badge>
                  </Box>
                </Group>
                <Switch
                  size="lg"
                  color="schoolBusYellow"
                  checked={!!value[group.routeOption.id]}
                  onChange={(event) =>
                    handleDoorToDoorToggle(
                      group.routeOption.id,
                      event.currentTarget.checked,
                    )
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
                    <Badge
                      key={idx}
                      size="md"
                      variant="outline"
                      color="schoolBusYellow"
                    >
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
                    <Text size="sm">First child:</Text>
                    <MoneyView size="sm" fw={600} value={basePrice} />
                  </Group>
                </Paper>

                {group.students.length > 1 && (
                  <Paper bg="schoolBusYellow.0" p="sm" radius="md">
                    <Group justify="space-between">
                      <Text size="sm">
                        Additional children ({group.students.length - 1} x{' '}
                        <MoneyView span value={pricePerAdditionalStudent} />
                        ):
                      </Text>
                      <MoneyView
                        size="sm"
                        fw={600}
                        value={pricePerAdditionalStudent?.multiply(
                          group.students.length - 1,
                        )}
                      />
                    </Group>
                  </Paper>
                )}

                <Paper bg="schoolBusYellow.1" p="sm" radius="md">
                  <Group justify="space-between">
                    <Text size="sm" fw={700}>
                      Total for this route:
                    </Text>
                    <MoneyView
                      size="sm"
                      fw={700}
                      value={calculateTotalCostPerGroup(group)}
                    />
                  </Group>
                </Paper>
              </Stack>
            </Stack>
          </Paper>
        );
      })}

      {/* Unavailable Routes */}
      {unavailableRoutes.map((group) => {
        const showMinyanDisclaimer = isMinyanRoute(group);

        return (
          <Paper
            key={group.routeOption.id}
            shadow="sm"
            p="md"
            radius="md"
            bg="gray.0"
          >
            <Stack gap="md">
              {/* Route Header - No Toggle */}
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
                      Door-to-door service not available for this route
                    </Text>
                    <Badge size="sm" color="stopSignRed" variant="light">
                      Unavailable
                    </Badge>
                  </Box>
                </Group>
              </Group>

              {/* Children on this route */}
              <Box>
                <Text size="sm" fw={500} c="dark" mb="xs">
                  Children on this route ({group.students.length}):
                </Text>
                <Group gap="xs">
                  {group.students.map((child, idx) => (
                    <Badge key={idx} size="md" variant="outline" color="gray">
                      {child.name || 'Unnamed Child'}
                    </Badge>
                  ))}
                </Group>
              </Box>

              {/* Minyan Disclaimer */}
              {showMinyanDisclaimer && (
                <Alert
                  icon={<TbInfoCircle size={16} />}
                  title="Minyan Route Notice"
                  color="stopSignRed"
                  variant="light"
                >
                  DNW does not currently offer door-to-door service for Minyan
                  routes.
                </Alert>
              )}
            </Stack>
          </Paper>
        );
      })}

      {/* Total Summary */}
      {totalDoorToDoorCost.isPositive() && (
        <Paper shadow="md" p="md" radius="md" bg="schoolBusYellow.1">
          <Group justify="space-between" align="center">
            <Box>
              <Text size="lg" fw={700} c="dark">
                Total Door-to-Door Service
              </Text>
              <Text size="sm" c="dimmed">
                Monthly additional cost
              </Text>
            </Box>
            <MoneyView
              size="xl"
              fw={700}
              c="schoolBusYellow.8"
              value={totalDoorToDoorCost}
              decimals={0}
            />
          </Group>
        </Paper>
      )}
    </Stack>
  );
}
