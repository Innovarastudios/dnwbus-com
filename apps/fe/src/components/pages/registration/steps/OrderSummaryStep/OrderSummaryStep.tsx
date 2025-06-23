'use client';

import React from 'react';
import {
  TbDiscount,
  TbEdit,
  TbHome,
  TbInfoCircle,
  TbMail,
  TbPhone,
  TbSchool,
  TbUser,
} from 'react-icons/tb';
import {
  Alert,
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  Divider,
  Grid,
  Group,
  Paper,
  Stack,
  Text,
} from '@mantine/core';
import { DnwTitle } from '@/components/DnwTitle';
import { GeocodedAddress } from '@/components/fields/text/AddressInput/hooks/usePlacesAutocomplete';
import { MoneyView } from '@/components/MoneyView';
import { DoorToDoorSettings } from '../DoorToDoorStep/DoorToDoorStep';
import {
  ChildInfo,
  RouteOption,
  SchoolOption,
} from '../StudentInfoStep/StudentInfoStep';

interface OrderSummaryStepProps {
  parentInfo: {
    prefix?: string;
    first_name: string;
    last_name: string;
    email: string;
    phone_number: string;
    address: string;
    address_components: GeocodedAddress | null;
  };
  students: ChildInfo[];
  schools: SchoolOption[];
  routeOptions: RouteOption[];
  doorToDoorSettings: DoorToDoorSettings;
  onEditParentInfo?: () => void;
  onEditStudents?: () => void;
  taxRate?: number; // e.g., 0.13 for 13% HST
}

export function OrderSummaryStep({
  parentInfo,
  students,
  schools,
  routeOptions,
  doorToDoorSettings,
  onEditParentInfo,
  onEditStudents,
  taxRate = 0.13,
}: OrderSummaryStepProps) {
  // Helper functions to get school and route info
  const getSchool = (schoolId?: number) => {
    return schools.find((s) => s.id === schoolId);
  };

  const getRoute = (routeId?: number) => {
    return routeOptions.find((r) => r.id === routeId);
  };

  // Calculate door-to-door discounts by route
  const calculateDoorToDoorDiscounts = () => {
    const discounts: Record<
      number,
      { students: ChildInfo[]; discount: number; savings: number }
    > = {};

    // Group students by route
    const studentsByRoute: Record<number, ChildInfo[]> = {};
    students.forEach((student) => {
      if (
        student.route_option_id &&
        doorToDoorSettings[student.route_option_id]
      ) {
        if (!studentsByRoute[student.route_option_id]) {
          studentsByRoute[student.route_option_id] = [];
        }
        studentsByRoute[student.route_option_id].push(student);
      }
    });

    // Calculate discounts for each route with multiple students
    Object.entries(studentsByRoute).forEach(([routeId, routeStudents]) => {
      const route = getRoute(Number(routeId));
      if (
        route &&
        routeStudents.length > 1 &&
        route.door_to_door_price_per_student_units
      ) {
        const fullPrice = route.door_to_door_price_per_student_units;
        const discountedPrice = fullPrice * 0.3; // 70% discount = pay 30%
        const savings =
          (fullPrice - discountedPrice) * (routeStudents.length - 1);

        discounts[Number(routeId)] = {
          students: routeStudents,
          discount: 0.7, // 70% discount
          savings: savings,
        };
      }
    });

    return discounts;
  };

  // Calculate totals
  const subtotal = students.reduce((sum, student) => {
    const route = getRoute(student.route_option_id);
    return sum + (route ? route.price.getAmount() : 0);
  }, 0);

  const doorToDoorFees = students.reduce((sum, student) => {
    const route = getRoute(student.route_option_id);
    if (
      route &&
      doorToDoorSettings[route.id] &&
      route.door_to_door_price_per_student_units
    ) {
      return sum + route.door_to_door_price_per_student_units;
    }
    return sum;
  }, 0);

  const doorToDoorDiscounts = calculateDoorToDoorDiscounts();
  const totalDoorToDoorSavings = Object.values(doorToDoorDiscounts).reduce(
    (sum, discount) => sum + discount.savings,
    0,
  );

  const subtotalAfterDiscounts =
    subtotal + doorToDoorFees - totalDoorToDoorSavings;
  const taxes = subtotalAfterDiscounts * taxRate;
  const grandTotal = subtotalAfterDiscounts + taxes;

  return (
    <Stack gap="lg">
      {/* Header */}
      <Box>
        <DnwTitle order={2} mb="xs">
          Final Summary & Submission
        </DnwTitle>
        <Text size="sm" c="dimmed">
          Review your registration details before submitting. You can edit any
          section by clicking the edit buttons.
        </Text>
      </Box>

      {/* Multi-child discount info */}
      {totalDoorToDoorSavings > 0 && (
        <Alert icon={<TbDiscount />} color="green" variant="light">
          <Text fw={600} mb="xs">
            Multi-Child Door-to-Door Discount Applied!
          </Text>
          <Text size="sm">
            Additional children on the same route receive a 70% discount on
            door-to-door service. You&apos;re saving{' '}
            <MoneyView value={totalDoorToDoorSavings} span fw={600} c="green" />{' '}
            with this discount.
          </Text>
        </Alert>
      )}

      {/* Parent Information */}
      <Card shadow="sm" padding="md" radius="md">
        <Group justify="space-between" mb="sm">
          <Text fw={600} size="lg">
            Parent Information
          </Text>
          {onEditParentInfo && (
            <Button
              variant="light"
              size="xs"
              leftSection={<TbEdit size={14} />}
              onClick={onEditParentInfo}
            >
              Edit
            </Button>
          )}
        </Group>
        <Stack gap="xs">
          <Text fw={500}>
            {parentInfo.prefix} {parentInfo.first_name} {parentInfo.last_name}
          </Text>
          <Group gap="xs">
            <TbMail size={16} />
            <Text size="sm" c="dimmed">
              {parentInfo.email}
            </Text>
          </Group>
          <Group gap="xs">
            <TbPhone size={16} />
            <Text size="sm" c="dimmed">
              {parentInfo.phone_number}
            </Text>
          </Group>
          <Group gap="xs">
            <TbHome size={16} />
            <Text size="sm" c="dimmed">
              {parentInfo.address}
            </Text>
          </Group>
        </Stack>
      </Card>

      {/* Student Details */}
      <Card shadow="sm" padding="md" radius="md">
        <Group justify="space-between" mb="sm">
          <Text fw={600} size="lg">
            Student Details
          </Text>
          {onEditStudents && (
            <Button
              variant="light"
              size="xs"
              leftSection={<TbEdit size={14} />}
              onClick={onEditStudents}
            >
              Edit
            </Button>
          )}
        </Group>
        <Stack gap="md">
          {students.map((student, index) => {
            const school = getSchool(student.school_id);
            const route = getRoute(student.route_option_id);
            const hasDoorToDoor = route && doorToDoorSettings[route.id];
            const routeDiscount = route ? doorToDoorDiscounts[route.id] : null;
            const isFirstChildOnRoute =
              routeDiscount && routeDiscount.students[0] === student;
            const hasDiscount = routeDiscount && !isFirstChildOnRoute;

            return (
              <Paper key={index} shadow="xs" p="md" radius="md" bg="gray.0">
                <Stack gap="md">
                  {/* Student Header */}
                  <Group gap="md">
                    <Avatar size="lg" color="schoolBusYellow" radius="xl">
                      <TbUser size={24} />
                    </Avatar>
                    <Box flex={1}>
                      <Group gap="xs">
                        <Text fw={500}>
                          {student.name || `Student ${index + 1}`}
                        </Text>
                        {hasDiscount && (
                          <Badge
                            color="green"
                            size="sm"
                            leftSection={<TbDiscount size={12} />}
                          >
                            70% Off Door-to-Door
                          </Badge>
                        )}
                      </Group>
                      <Text size="sm" c="dimmed">
                        Age: {student.age || 'Not specified'}, Grade{' '}
                        {student.grade || 'Not specified'}
                      </Text>
                    </Box>
                  </Group>

                  {/* Student Details Grid */}
                  <Grid gutter="xs">
                    <Grid.Col span={12}>
                      <Group gap="xs" mb="xs">
                        <TbSchool size={16} />
                        <Text size="sm" fw={500}>
                          {school?.name || 'School not selected'}
                        </Text>
                      </Group>
                    </Grid.Col>

                    <Grid.Col span={8}>
                      <Text size="sm" c="dimmed">
                        Bus Route:
                      </Text>
                    </Grid.Col>
                    <Grid.Col span={4}>
                      <Text size="sm" ta="right">
                        {route?.name || 'Not selected'}
                      </Text>
                    </Grid.Col>

                    <Grid.Col span={8}>
                      <Text size="sm" c="dimmed">
                        Route Price:
                      </Text>
                    </Grid.Col>
                    <Grid.Col span={4}>
                      <Text size="sm" ta="right">
                        {route ? (
                          <MoneyView value={route.price.getAmount()} span />
                        ) : (
                          '$0.00'
                        )}
                      </Text>
                    </Grid.Col>

                    {hasDoorToDoor && (
                      <>
                        <Grid.Col span={8}>
                          <Group gap={4}>
                            <Text size="sm" c="dimmed">
                              Door-to-Door Service:
                            </Text>
                            {hasDiscount && (
                              <TbInfoCircle size={12} color="green" />
                            )}
                          </Group>
                        </Grid.Col>
                        <Grid.Col span={4}>
                          <Stack gap={0} align="flex-end">
                            {hasDiscount ? (
                              <>
                                <MoneyView
                                  value={
                                    route.door_to_door_price_per_student_units ||
                                    0
                                  }
                                  size="xs"
                                  c="dimmed"
                                  td="line-through"
                                  ta="right"
                                />
                                <MoneyView
                                  value={
                                    (route.door_to_door_price_per_student_units ||
                                      0) * 0.3
                                  }
                                  size="sm"
                                  c="green"
                                  fw={500}
                                  ta="right"
                                />
                              </>
                            ) : (
                              <MoneyView
                                value={
                                  route.door_to_door_price_per_student_units ||
                                  0
                                }
                                size="sm"
                                ta="right"
                              />
                            )}
                          </Stack>
                        </Grid.Col>
                      </>
                    )}

                    <Grid.Col span={12}>
                      <Divider my="xs" />
                    </Grid.Col>

                    <Grid.Col span={8}>
                      <Text size="sm" fw={500}>
                        Student Total:
                      </Text>
                    </Grid.Col>
                    <Grid.Col span={4}>
                      <MoneyView
                        value={
                          (route?.price.getAmount() || 0) +
                          (hasDoorToDoor
                            ? hasDiscount
                              ? (route.door_to_door_price_per_student_units ||
                                  0) * 0.3
                              : route.door_to_door_price_per_student_units || 0
                            : 0)
                        }
                        size="sm"
                        ta="right"
                        fw={500}
                      />
                    </Grid.Col>
                  </Grid>
                </Stack>
              </Paper>
            );
          })}
        </Stack>
      </Card>

      {/* Payment Summary */}
      <Card shadow="sm" padding="md" radius="md">
        <Group justify="space-between" mb="sm">
          <Text fw={600} size="lg">
            Payment Summary
          </Text>
        </Group>
        <Stack gap="sm">
          <Group justify="space-between">
            <Text size="sm" c="dimmed">
              Route Fees
            </Text>
            <MoneyView value={subtotal} size="sm" />
          </Group>

          {doorToDoorFees > 0 && (
            <Group justify="space-between">
              <Text size="sm" c="dimmed">
                Door-to-Door Fees
              </Text>
              <MoneyView value={doorToDoorFees} size="sm" />
            </Group>
          )}

          {totalDoorToDoorSavings > 0 ? (
            <>
              <Divider my="xs" />
              
              <Group justify="space-between">
                <Text size="sm" fw={500}>
                  Subtotal Before Discounts
                </Text>
                <MoneyView value={subtotal + doorToDoorFees} size="sm" fw={500} />
              </Group>

              <Box bg="green.0" p="sm" radius="sm" my="xs">
                <Group justify="space-between">
                  <Group gap="xs">
                    <Text size="sm" c="green.8" fw={600}>
                      Multi-Child Door-to-Door Discount
                    </Text>
                    <Badge color="green" size="sm" variant="filled">
                      70% OFF
                    </Badge>
                  </Group>
                  <MoneyView
                    value={-totalDoorToDoorSavings}
                    size="sm"
                    c="green.8"
                    fw={600}
                    showNegative
                  />
                </Group>
              </Box>

              <Group justify="space-between">
                <Text size="sm" fw={500}>
                  Subtotal After Discounts
                </Text>
                <MoneyView value={subtotalAfterDiscounts} size="sm" fw={500} />
              </Group>
            </>
          ) : (
            <>
              <Divider my="xs" />
              
              <Group justify="space-between">
                <Text size="sm" fw={500}>
                  Subtotal
                </Text>
                <MoneyView value={subtotalAfterDiscounts} size="sm" fw={500} />
              </Group>
            </>
          )}

          <Group justify="space-between">
            <Text size="sm" c="dimmed">
              HST ({(taxRate * 100).toFixed(0)}%)
            </Text>
            <MoneyView value={taxes} size="sm" />
          </Group>

          <Divider my="sm" />

          <Group justify="space-between" pt="xs">
            <Text size="xl" fw={700}>
              Grand Total
            </Text>
            <MoneyView
              value={grandTotal}
              size="xl"
              fw={700}
              c="schoolBusYellow.8"
            />
          </Group>
        </Stack>
      </Card>
    </Stack>
  );
}
