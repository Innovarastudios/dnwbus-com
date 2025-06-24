'use client';

import React, { useMemo } from 'react';
import {
  TbDiscount,
  TbEdit,
  TbHome,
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
import { calculateOrderSummary, TAX_RATE } from './utils/calculateOrderSummary';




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
}: OrderSummaryStepProps) {
  const orderSummary = useMemo(() => {
    return calculateOrderSummary({
      students,
      schools,
      routeOptions,
      doorToDoorSettings,
    });
  }, [students, schools, routeOptions, doorToDoorSettings]);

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
      {orderSummary.totalDiscount.isPositive() && (
        <Alert icon={<TbDiscount />} color="green" variant="light">
          <Text fw={600} mb="xs">
            Multi-Child Door-to-Door Discount Applied!
          </Text>
          <Text size="sm">
            Additional students on the same route receive a discount on
            door-to-door service. You&apos;re saving{' '}
            <MoneyView
              value={orderSummary.totalDiscount}
              span
              fw={600}
              c="green"
            />{' '}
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
          {orderSummary.students.map((student, index) => {
            return (
              <Paper key={index} shadow="xs" p="md" radius="md" bg="gray.0">
                <Stack gap="md">
                  {/* Student Header */}
                  <Group gap="md">
                    <Avatar size="lg" color="schoolBusYellow" radius="xl">
                      <TbUser size={24} />
                    </Avatar>
                    <Box flex={1}>
                      <Text fw={500}>
                        {student.name || `Student ${index + 1}`}
                      </Text>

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
                          {student.schoolName || 'School not selected'}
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
                        {student.routeOptionName || 'Not selected'}
                      </Text>
                    </Grid.Col>

                    <Grid.Col span={8}>
                      <Text size="sm" c="dimmed">
                        Route Price:
                      </Text>
                    </Grid.Col>
                    <Grid.Col span={4}>
                      <MoneyView
                        size="sm"
                        ta="right"
                        value={student.routePrice}
                      />
                    </Grid.Col>

                    {student.doorToDoorPrice && (
                      <>
                        <Grid.Col span={8}>
                          <Group gap={4}>
                            <Text size="sm" c="dimmed">
                              Door-to-Door Service:
                            </Text>
                            {student.doorToDoorDiscount && (
                              <Badge color="green" size="xs" variant="filled">
                                DISCOUNTED
                              </Badge>
                            )}
                          </Group>
                        </Grid.Col>
                        <Grid.Col span={4}>
                          <Stack gap={0} align="flex-end">
                            {student.doorToDoorDiscount &&
                            !student.doorToDoorDiscount.firstChild ? (
                              <>
                                <MoneyView
                                  value={
                                    student.doorToDoorDiscount.firstChildPrice
                                  }
                                  size="xs"
                                  c="dimmed"
                                  td="line-through"
                                  ta="right"
                                />
                                <MoneyView
                                  value={student.doorToDoorPrice}
                                  size="sm"
                                  c="green"
                                  fw={500}
                                  ta="right"
                                />
                              </>
                            ) : (
                              <MoneyView
                                value={student.doorToDoorPrice}
                                size="sm"
                                ta="right"
                              />
                            )}
                            {student.doorToDoorDiscount?.firstChild ? (
                              <Text size="xs" c="dimmed" ta="left">
                                Subsequent students only{' '}
                                <MoneyView
                                  value={
                                    student.doorToDoorDiscount
                                      .additionalChildPrice
                                  }
                                  span
                                />
                              </Text>
                            ) : undefined}
                          </Stack>
                        </Grid.Col>
                        <Grid.Col span={12}>
                          <Divider my="xs" />
                          <Group justify="space-between">
                            <Text size="sm" c="dimmed">
                              Student Total:
                            </Text>
                            <MoneyView
                              value={student.routePrice.add(
                                student.doorToDoorPrice,
                              )}
                              size="md"
                              fw={700}
                              c="schoolBusYellow.8"
                              ta="right"
                            />
                          </Group>
                        </Grid.Col>
                      </>
                    )}
                  </Grid>
                </Stack>
              </Paper>
            );
          })}
        </Stack>
      </Card>

      {/* Discounts Applied */}
      {orderSummary.discounts.length > 0 && (
        <Card shadow="sm" padding="md" radius="md">
          <Text fw={600} size="lg">
            Discounts Applied
          </Text>
          <Stack gap="sm" mt="xs">
            {orderSummary.discounts.map((discount, index) => (
              <Group key={index} justify="space-between">
                <Group gap="xs">
                  <TbDiscount size={16} />
                  <Text size="sm" fw={500}>
                    {discount.name}
                  </Text>
                </Group>
                <MoneyView
                  value={discount.amount}
                  size="sm"
                  c="green.8"
                  fw={600}
                  showNegative
                />
              </Group>
            ))}
          </Stack>
        </Card>
      )}

      {/* Payment Summary */}
      <Card shadow="sm" padding="md" radius="md">
        <Group justify="space-between" mb="sm">
          <Text fw={600} size="lg">
            Order Total
          </Text>
        </Group>
        <Stack gap="sm">
          <Group justify="space-between">
            <Text size="sm" c="dimmed">
              Subtotal
            </Text>
            <MoneyView value={orderSummary.subtotalBeforeDiscount} size="sm" />
          </Group>

          {orderSummary.totalDiscount.isPositive() && (
            <Group justify="space-between">
              <Text size="sm" c="dimmed">
                Discounts
              </Text>
              <MoneyView
                value={orderSummary.totalDiscount.multiply(-1)}
                size="sm"
                showNegative
                c={'green.8'}
                fw={600}
              />
            </Group>
          )}

          {orderSummary.totalDiscount.isPositive() && (
            <>
              <Divider my="xs" />

              <Group justify="space-between">
                <Text size="sm" fw={500}>
                  Subtotal After Discounts
                </Text>
                <MoneyView
                  value={orderSummary.subtotalAfterDiscount}
                  size="sm"
                  fw={500}
                />
              </Group>
            </>
          )}

          <Group justify="space-between">
            <Text size="sm" c="dimmed">
              HST ({TAX_RATE}%)
            </Text>
            <MoneyView value={orderSummary.tax} size="sm" />
          </Group>

          <Divider my="sm" />

          <Group justify="space-between" pt="xs">
            <Text size="xl" fw={700}>
              Grand Total
            </Text>
            <MoneyView
              value={orderSummary.grandTotal}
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