import React, { useState } from 'react';
import { TbBus, TbUser } from 'react-icons/tb';
import {
  Stack,
  Paper,
  Group,
  Text,
  Avatar,
  Switch,
  Divider,
  Badge,
  Box
} from '@mantine/core';
import { DnwTitle } from '@/components/DnwTitle';
import { ChildInfo, RouteOption, SchoolOption } from '../StudentInfoStep/StudentInfoStep';

interface DoorToDoorSettings {
  [routeId: number]: boolean;
}

interface DoorToDoorStepProps {
  children: ChildInfo[];
  schools: SchoolOption[];
  routeOptions: RouteOption[];
  value: DoorToDoorSettings;
  onChange: (settings: DoorToDoorSettings) => void;
}

interface RouteGroup {
  routeOption: RouteOption;
  children: Array<ChildInfo & { school?: SchoolOption }>;
}

export function DoorToDoorStep({
  children,
  schools,
  routeOptions,
  value,
  onChange
}: DoorToDoorStepProps) {
  // Group children by route
  const routeGroups: RouteGroup[] = React.useMemo(() => {
    const groups = new Map<number, RouteGroup>();

    children.forEach(child => {
      if (child.route_option_id) {
        const routeOption = routeOptions.find(r => r.id === child.route_option_id);
        if (routeOption) {
          if (!groups.has(routeOption.id)) {
            groups.set(routeOption.id, {
              routeOption,
              children: []
            });
          }
          const school = schools.find(s => s.id === child.school_id);
          groups.get(routeOption.id)!.children.push({ ...child, school });
        }
      }
    });

    return Array.from(groups.values());
  }, [children, schools, routeOptions]);

  const handleToggleChange = (routeId: number, checked: boolean) => {
    onChange({
      ...value,
      [routeId]: checked
    });
  };

  const formatPrice = (price: any) => {
    if (typeof price === 'object' && price.getCurrencyInfo) {
      return `${price.getCurrencyInfo().symbol_native}${price.toString()}`;
    }
    return `$${price}`;
  };

  const getDoorToDoorPrice = (routeOption: RouteOption) => {
    if (routeOption.door_to_door_price_per_student_units) {
      return `$${routeOption.door_to_door_price_per_student_units}`;
    }
    return '$50'; // fallback
  };

  return (
    <Stack gap="lg">
      {routeGroups.map((group) => (
        <Paper key={group.routeOption.id} shadow="sm" p="md" radius="md">
          <Stack gap="md">
            {/* Route Header */}
            <Group justify="space-between" align="center">
              <Group gap="md">
                <Avatar
                  size="lg"
                  radius="xl"
                  color="schoolBusYellow"
                  variant="light"
                >
                  <TbBus size={24} />
                </Avatar>
                <Box>
                  <Text size="lg" fw={600} c="dark">
                    {group.routeOption.name}
                  </Text>
                  <Text size="sm" c="dimmed">
                    Route {group.routeOption.id}
                  </Text>
                </Box>
              </Group>
              <Badge
                color="schoolBusYellow"
                variant="light"
                size="lg"
              >
                {group.children.length} {group.children.length === 1 ? 'Child' : 'Children'}
              </Badge>
            </Group>

            {/* Children Assigned */}
            <Stack gap="xs">
              <Text size="md" fw={500} c="dark">
                Children Assigned:
              </Text>
              <Stack gap="xs">
                {group.children.map((child, idx) => (
                  <Paper key={idx} bg="gray.0" p="sm" radius="md">
                    <Group justify="space-between">
                      <Group gap="sm">
                        <Avatar
                          size="sm"
                          radius="xl"
                          color="schoolBusYellow"
                          variant="filled"
                        >
                          <TbUser size={14} />
                        </Avatar>
                        <Text size="sm" fw={500}>
                          {child.name || 'Unnamed Child'}
                        </Text>
                      </Group>
                      <Group gap="md">
                        {child.grade && (
                          <Text size="xs" c="dimmed">
                            Grade {child.grade}
                          </Text>
                        )}
                        {child.school && (
                          <Text size="xs" c="dimmed">
                            {child.school.name}
                          </Text>
                        )}
                      </Group>
                    </Group>
                  </Paper>
                ))}
              </Stack>
            </Stack>

            {/* Pricing Details */}
            <Stack gap="xs">
              <Text size="md" fw={500} c="dark">
                Pricing Details:
              </Text>
              <Stack gap="xs">
                <Paper bg="yellow.0" p="sm" radius="md">
                  <Group justify="space-between">
                    <Text size="sm" fw={500}>
                      Base Rate (1st Child):
                    </Text>
                    <Text size="sm" fw={600}>
                      {formatPrice(group.routeOption.price)}
                    </Text>
                  </Group>
                </Paper>
                {group.children.length > 1 && (
                  <Paper bg="yellow.0" p="sm" radius="md">
                    <Group justify="space-between">
                      <Text size="sm" fw={500}>
                        Additional Child Rate:
                      </Text>
                      <Text size="sm" fw={600}>
                        {formatPrice(group.routeOption.price)} {/* This should be adjusted based on business logic */}
                      </Text>
                    </Group>
                  </Paper>
                )}
              </Stack>
            </Stack>
          </Stack>
        </Paper>
      ))}

      {/* Door-to-Door Service Section */}
      {routeGroups.some(group => group.routeOption.is_door_to_door_offered) && (
        <Paper shadow="sm" radius="md" p="md">
          <Stack gap="md">
            <DnwTitle order={3}>Door-to-Door Service</DnwTitle>

            <Stack gap={0}>
              {routeGroups
                .filter(group => group.routeOption.is_door_to_door_offered)
                .map((group, index, arr) => (
                  <React.Fragment key={group.routeOption.id}>
                    <Group justify="space-between" p="md">
                      <Group gap="md">
                        <Avatar
                          size="xl"
                          radius="xl"
                          color="gray"
                          variant="light"
                        >
                          <TbBus size={24} />
                        </Avatar>
                        <Box>
                          <Text size="md" fw={600} c="dark">
                            {group.routeOption.name}
                          </Text>
                          <Text size="sm" c="dimmed">
                            Add {getDoorToDoorPrice(group.routeOption)} per child
                          </Text>
                        </Box>
                      </Group>

                      <Switch
                        size="lg"
                        color="schoolBusYellow"
                        checked={!!value[group.routeOption.id]}
                        onChange={(event) =>
                          handleToggleChange(group.routeOption.id, event.currentTarget.checked)
                        }
                      />
                    </Group>
                    {index < arr.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
            </Stack>
          </Stack>
        </Paper>
      )}
    </Stack>
  );
} 