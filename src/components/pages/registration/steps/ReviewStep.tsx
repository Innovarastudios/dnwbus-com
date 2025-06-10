import React from 'react';
import { Money } from 'ts-money';
import { Box, Divider, Group, Stack, Text, Title } from '@mantine/core';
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
  let total = new Money(0, 'CAD');

  return (
    <Stack>
      {!hideTitle && <Title order={2}>Review</Title>}
      {childrenInfo.map((child, idx) => {
        const school = schools.find((s) => s.id === child.school_id);
        const routeOptions = child.school_id
          ? routeOptionsBySchool[child.school_id]
          : [];
        const routeOption = routeOptions?.find(
          (r) => r.id === child.route_option_id,
        );
        const price = routeOption ? routeOption.price : null;
        if (price) {
          total = total.add(price);
        }
        return (
          <Box
            key={idx}
            p="md"
            style={{ border: '1px solid #eee', borderRadius: 8 }}
          >
            <Group justify="space-between" mb="xs">
              <Title order={3}>{child.name || `Child ${idx + 1}`}</Title>
              <Text>
                {price
                  ? `${price.getCurrencyInfo().symbol_native}${price.toString()}`
                  : 'No price'}
              </Text>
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
              </Text>
            </Stack>
          </Box>
        );
      })}
      <Divider my="sm" />
      <Group justify="space-between">
        <Title order={3}>Total</Title>
        <Text>
          {total.getCurrencyInfo().symbol_native}
          {total.toString()}
        </Text>
      </Group>
    </Stack>
  );
}
