'use client';

import { useShow } from '@refinedev/core';
import { Badge, Card, Group, ScrollArea, Stack, Text } from '@mantine/core';
import { Show } from '@/components/admin';
import { RouteOptionEntitlementsList } from '@/components/admin/route_options/RouteOptionEntitlementsList';
import { DnwTitle } from '@/components/DnwTitle';
import { IRouteOption } from '@/types/admin';

export default function RouteOptionShow() {
  // `routeOptions` resource and the `id` will be inferred from the route.
  // Because we've defined `/routeOptions/show/:id` as the `show` action of the `routeOptions` resource.
  const {
    query: { data, isLoading },
  } = useShow<IRouteOption>();

  const routeOptionData = data?.data;

  return (
    <ScrollArea>
      <Show isLoading={isLoading}>
        <Stack>
          <Card withBorder padding="lg">
            <Stack>
              <DnwTitle order={2}>{routeOptionData?.name}</DnwTitle>

              <Group>
                <Text fw={600}>Base Price:</Text>
                <Text>
                  ${((routeOptionData?.price_units ?? 0) / 100).toFixed(2)}{' '}
                  {routeOptionData?.price_currency}
                </Text>
              </Group>

              <Group>
                <Text fw={600}>Door-to-Door Service:</Text>
                {routeOptionData?.is_door_to_door_offered ? (
                  <Badge color="green" variant="light">
                    Available
                  </Badge>
                ) : (
                  <Badge color="gray" variant="light">
                    Not Available
                  </Badge>
                )}
              </Group>

              {routeOptionData?.is_door_to_door_offered && (
                <Stack gap="xs">
                  {(routeOptionData.door_to_door_price_per_family_units !==
                    null ||
                    routeOptionData.door_to_door_price_per_student_units !==
                      null) && (
                    <Group>
                      <Text fw={600}>
                        Door-to-Door Base Price (First Child):
                      </Text>
                      <Text>
                        +$
                        {(
                          ((routeOptionData.door_to_door_price_per_family_units ||
                            0) +
                            (routeOptionData.door_to_door_price_per_student_units ||
                              0)) /
                          100
                        ).toFixed(2)}{' '}
                        {routeOptionData.price_currency}
                      </Text>
                    </Group>
                  )}
                  {routeOptionData.door_to_door_price_per_student_units !==
                    null && (
                    <Group>
                      <Text fw={600}>
                        Door-to-Door Price (Additional Children):
                      </Text>
                      <Text>
                        +$
                        {(
                          routeOptionData.door_to_door_price_per_student_units /
                          100
                        ).toFixed(2)}{' '}
                        {routeOptionData.price_currency}
                      </Text>
                    </Group>
                  )}
                </Stack>
              )}
            </Stack>
          </Card>

          {routeOptionData && (
            <RouteOptionEntitlementsList routeOptionId={routeOptionData.id} />
          )}
        </Stack>
      </Show>
    </ScrollArea>
  );
}
