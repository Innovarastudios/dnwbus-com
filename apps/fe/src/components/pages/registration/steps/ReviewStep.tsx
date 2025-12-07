import React from 'react';
import { Money } from 'ts-money';
import { Box, Divider, Group, Stack, Text } from '@mantine/core';
import { DnwTitle } from '@/components/DnwTitle';
import { ChildInfo, RouteOption, SchoolOption } from './StudentInfoStep';

interface ReviewStepProps {
  childrenInfo: ChildInfo[];
  schools: SchoolOption[];
  routeOptionsBySchool: Record<number, RouteOption[]>;
  hideTitle?: boolean;
}

export function ReviewStep({
  childrenInfo,
  schools,
  routeOptionsBySchool,
  hideTitle = false,
}: ReviewStepProps) {
  let baseTotal = new Money(0, 'CAD');
  let doorToDoorPerFamilyTotal = new Money(0, 'CAD');
  let doorToDoorPerStudentTotal = new Money(0, 'CAD');

  // Track unique families requesting door-to-door (one fee per family even with multiple children)
  const familiesRequestingDoorToDoor = new Set<number>();

  return (
    <Stack>
      {!hideTitle && <DnwTitle order={2}>Review</DnwTitle>}
      {childrenInfo.map((child, idx) => {
        const school = schools.find((s) => s.id === child.school_id);
        const routeOptions = child.school_id
          ? routeOptionsBySchool[child.school_id]
          : [];
        const routeOption = routeOptions?.find(
          (r) => r.id === child.route_option_id,
        );

        let childTotal = new Money(0, 'CAD');

        // Base price
        if (routeOption) {
          // eslint-disable-next-line react-hooks/immutability
          baseTotal = baseTotal.add(routeOption.price);
          childTotal = childTotal.add(routeOption.price);

          // Door-to-door fees
          if (
            child.door_to_door_selected &&
            routeOption.is_door_to_door_offered
          ) {
            // Per-family fee (only charge once per family)
            if (
              routeOption.door_to_door_price_per_family_units &&
              !familiesRequestingDoorToDoor.has(1)
            ) {
              const familyFee = new Money(
                routeOption.door_to_door_price_per_family_units,
                'CAD',
              );
              doorToDoorPerFamilyTotal =
                doorToDoorPerFamilyTotal.add(familyFee);
              familiesRequestingDoorToDoor.add(1); // Track that family fee has been added
            }

            // Per-student fee
            if (routeOption.door_to_door_price_per_student_units) {
              const studentFee = new Money(
                routeOption.door_to_door_price_per_student_units,
                'CAD',
              );
              doorToDoorPerStudentTotal =
                doorToDoorPerStudentTotal.add(studentFee);
              childTotal = childTotal.add(studentFee);
            }
          }
        }

        return (
          <Box
            key={idx}
            p="md"
            style={{ border: '1px solid #eee', borderRadius: 8 }}
          >
            <Group justify="space-between" mb="xs">
              <DnwTitle order={3}>{child.name || `Child ${idx + 1}`}</DnwTitle>
              <Stack gap={2} align="flex-end">
                {routeOption && (
                  <>
                    <Text size="sm">
                      Base: {routeOption.price.getCurrencyInfo().symbol_native}
                      {routeOption.price.toString()}
                    </Text>
                    {child.door_to_door_selected &&
                      routeOption.is_door_to_door_offered &&
                      routeOption.door_to_door_price_per_student_units && (
                        <Text size="sm" c="green">
                          +Door-to-Door: $
                          {(
                            routeOption.door_to_door_price_per_student_units /
                            100
                          ).toFixed(2)}
                        </Text>
                      )}
                    <Text fw={600}>
                      Total: {childTotal.getCurrencyInfo().symbol_native}
                      {childTotal.toString()}
                    </Text>
                  </>
                )}
                {!routeOption && <Text>No price</Text>}
              </Stack>
            </Group>
            <Stack gap={2}>
              <Text c="dimmed" size="sm" fw={600}>
                School
              </Text>
              <Text fw={600}>
                {school ? `${school.name} (${school.code})` : 'Not selected'}
              </Text>
            </Stack>
            <Stack gap={2}>
              <Text c="dimmed" size="sm" fw={600}>
                Route Option
              </Text>
              <Text fw={600}>
                {routeOption ? routeOption.name : 'Not selected'}
                {child.door_to_door_selected &&
                  routeOption?.is_door_to_door_offered && (
                    <Text size="sm" c="green" fw={400}>
                      + Door-to-Door Service
                    </Text>
                  )}
              </Text>
            </Stack>
          </Box>
        );
      })}
      <Divider my="sm" />
      <Stack gap={4}>
        <Group justify="space-between">
          <Text>Base Total</Text>
          <Text>
            {baseTotal.getCurrencyInfo().symbol_native}
            {baseTotal.toString()}
          </Text>
        </Group>
        {doorToDoorPerFamilyTotal.amount > 0 && (
          <Group justify="space-between">
            <Text c="green">Door-to-Door (Per Family)</Text>
            <Text c="green">
              +{doorToDoorPerFamilyTotal.getCurrencyInfo().symbol_native}
              {doorToDoorPerFamilyTotal.toString()}
            </Text>
          </Group>
        )}
        {doorToDoorPerStudentTotal.amount > 0 && (
          <Group justify="space-between">
            <Text c="green">Door-to-Door (Per Student)</Text>
            <Text c="green">
              +{doorToDoorPerStudentTotal.getCurrencyInfo().symbol_native}
              {doorToDoorPerStudentTotal.toString()}
            </Text>
          </Group>
        )}
        <Divider my="xs" />
        <Group justify="space-between">
          <DnwTitle order={3}>Total</DnwTitle>
          <Text fw={600}>
            {
              baseTotal
                .add(doorToDoorPerFamilyTotal)
                .add(doorToDoorPerStudentTotal)
                .getCurrencyInfo().symbol_native
            }
            {baseTotal
              .add(doorToDoorPerFamilyTotal)
              .add(doorToDoorPerStudentTotal)
              .toString()}
          </Text>
        </Group>
      </Stack>
    </Stack>
  );
}
