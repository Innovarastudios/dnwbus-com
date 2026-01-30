import React from 'react';
import { Money } from 'ts-money';
import { Card, Divider, Group, Stack, Text } from '@mantine/core';
import { MoneyView } from '@/components/MoneyView';
import {
  IRegistrationAdminView,
  IStudentAdminView,
} from '@/types/registration';

interface RouteOptionData {
  id: string;
  name: string;
  price_units: number;
  door_to_door_price_per_family_units?: number;
  door_to_door_price_per_student_units?: number;
}

interface RegistrationCostBreakdownProps {
  registration: IRegistrationAdminView;
  routeOptions: RouteOptionData[];
  depositPerChildUnits: number;
}

export const TAX_RATE = 13;

export function RegistrationCostBreakdown({
  registration,
  routeOptions,
  depositPerChildUnits,
}: RegistrationCostBreakdownProps) {
  // Helper to get pricing for a student - use materialized pricing if available
  const getStudentPricing = (student: IStudentAdminView) => {
    // If student has materialized pricing, use it
    if (student.is_pricing_materialized) {
      return {
        id: String(student.route_option_id),
        name: student.route_option_name,
        price_units: student.price_units,
        door_to_door_price_per_family_units:
          student.door_to_door_price_per_family_units ?? undefined,
        door_to_door_price_per_student_units:
          student.door_to_door_price_per_student_units ?? undefined,
      };
    }
    // Fall back to route_options for non-materialized (in-progress registrations)
    return routeOptions.find((r) => r.name === student.route_option_name);
  };

  // Group students by route to calculate door-to-door discounts
  const studentsByRouteId = (registration.students || []).reduce<{
    [routeId: string]: IStudentAdminView[];
  }>((acc, student) => {
    const pricing = getStudentPricing(student);
    if (!pricing) return acc;

    return {
      ...acc,
      [pricing.id]: [...(acc[pricing.id] ?? []), student],
    };
  }, {});

  // Calculate costs for each student
  const routesWithFirstStudentSeen = new Set<string>();
  const studentCosts = (registration.students || []).map((student) => {
    const pricing = getStudentPricing(student);
    if (!pricing) {
      return {
        student,
        basePrice: new Money(0, 'CAD'),
        doorToDoorPrice: new Money(0, 'CAD'),
        isFirstChild: false,
      };
    }

    const basePrice = new Money(pricing.price_units, 'CAD');
    const isFirstChild = !routesWithFirstStudentSeen.has(pricing.id);
    routesWithFirstStudentSeen.add(pricing.id);

    let doorToDoorPrice = new Money(0, 'CAD');
    if (student.door_to_door_requested) {
      const perFamilyFee = new Money(
        pricing.door_to_door_price_per_family_units ?? 0,
        'CAD',
      );
      const perStudentFee = new Money(
        pricing.door_to_door_price_per_student_units ?? 0,
        'CAD',
      );

      doorToDoorPrice = isFirstChild
        ? perFamilyFee.add(perStudentFee)
        : perStudentFee;
    }

    return {
      student,
      basePrice,
      doorToDoorPrice,
      isFirstChild,
      routeOption: pricing,
    };
  });

  // Calculate discounts
  const discounts: { name: string; amount: Money }[] = [];
  Object.entries(studentsByRouteId).forEach(([routeId, students]) => {
    // Get pricing from first student in this route group
    const firstStudent = students[0];
    if (!firstStudent) return;
    const pricing = getStudentPricing(firstStudent);
    if (!pricing) return;

    const doorToDoorStudents = (students || []).filter(
      (s) => s.door_to_door_requested,
    );
    if (doorToDoorStudents.length > 1) {
      const perFamilyFee = new Money(
        pricing.door_to_door_price_per_family_units ?? 0,
        'CAD',
      );
      const discountQuantity = doorToDoorStudents.length - 1;

      discounts.push({
        name: `Door-to-Door Multi-Child - ${pricing.name}`,
        amount: perFamilyFee.multiply(discountQuantity),
      });
    }
  });

  // Calculate totals
  const subtotalBeforeDiscount = (studentCosts || []).reduce(
    (total, { basePrice, doorToDoorPrice }) =>
      total.add(basePrice).add(doorToDoorPrice),
    new Money(0, 'CAD'),
  );

  const totalDiscount = (discounts || []).reduce(
    (total, { amount }) => total.add(amount),
    new Money(0, 'CAD'),
  );

  const subtotalAfterDiscount = subtotalBeforeDiscount.subtract(totalDiscount);
  const tax = subtotalAfterDiscount.multiply(TAX_RATE / 100);
  const grandTotal = subtotalAfterDiscount.add(tax);
  const totalDeposit = new Money(
    depositPerChildUnits * registration.student_count,
    'CAD',
  );
  const balanceDue = grandTotal.subtract(totalDeposit);

  return (
    <Card withBorder>
      <Stack gap="md">
        <Text size="lg" fw={700}>
          Cost Breakdown
        </Text>

        {/* Student costs */}
        <Stack gap="sm">
          {studentCosts.map(
            ({
              student,
              basePrice,
              doorToDoorPrice,
              isFirstChild,
              routeOption,
            }) => (
              <div key={student.id}>
                <Text fw={600} mb="xs">
                  {student.name}
                </Text>
                <Stack gap={4} ml="md">
                  <Group justify="space-between">
                    <Text size="sm">{student.route_option_name}</Text>
                    <MoneyView value={basePrice} />
                  </Group>
                  {student.door_to_door_requested &&
                    doorToDoorPrice.isPositive() && (
                      <Group justify="space-between">
                        <Text size="sm">
                          Door-to-Door Service
                          {isFirstChild &&
                            routeOption &&
                            studentsByRouteId[routeOption.id].filter(
                              (s) => s.door_to_door_requested,
                            ).length > 1 && (
                              <Text span size="xs" c="dimmed">
                                {' '}
                                (includes family fee)
                              </Text>
                            )}
                        </Text>
                        <MoneyView value={doorToDoorPrice} />
                      </Group>
                    )}
                </Stack>
              </div>
            ),
          )}
        </Stack>

        <Divider />

        {/* Subtotal before discount */}
        <Group justify="space-between">
          <Text>Subtotal</Text>
          <MoneyView value={subtotalBeforeDiscount} />
        </Group>

        {/* Discounts */}
        {discounts.length > 0 && (
          <>
            {discounts.map(({ name, amount }, index) => (
              <Group key={index} justify="space-between">
                <Text size="sm" c="green">
                  {name}
                </Text>
                <Text c="green">
                  -<MoneyView value={amount} span />
                </Text>
              </Group>
            ))}
            <Divider />
          </>
        )}

        {/* Subtotal after discount */}
        {totalDiscount.isPositive() && (
          <Group justify="space-between">
            <Text>Subtotal after discount</Text>
            <MoneyView value={subtotalAfterDiscount} />
          </Group>
        )}

        {/* Tax */}
        <Group justify="space-between">
          <Text size="sm">HST ({TAX_RATE}%)</Text>
          <MoneyView value={tax} />
        </Group>

        <Divider />

        {/* Grand total */}
        <Group justify="space-between">
          <Text size="lg" fw={700}>
            Total
          </Text>
          <Text size="lg" fw={700} c="green">
            <MoneyView value={grandTotal} span />
          </Text>
        </Group>

        <Divider />

        {/* Deposit and balance */}
        <Group justify="space-between">
          <Text size="sm">Deposit Required</Text>
          <MoneyView value={totalDeposit} />
        </Group>
        <Group justify="space-between">
          <Text size="sm">Balance Due</Text>
          <MoneyView value={balanceDue} />
        </Group>
      </Stack>
    </Card>
  );
}
