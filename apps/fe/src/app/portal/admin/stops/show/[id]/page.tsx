'use client';

import { useShow } from '@refinedev/core';
import { TbMapPin } from 'react-icons/tb';
import { Card, Stack, Text, Title } from '@mantine/core';
import { Show } from '@/components/admin';
import { AddressMapView } from '@/components/admin/AddressMapView';
import { config } from '@/lib/config';
import { IStop } from '@/types/admin';

export default function StopShow() {
  const {
    query: { data, isLoading },
  } = useShow<IStop>();

  const stopData = data?.data;

  // Convert stop data to AddressMapView format
  const addresses = stopData
    ? [
        {
          address_line1: stopData.address,
          latitude: parseFloat(stopData.lat),
          longitude: parseFloat(stopData.lon),
          address_type: 'stop',
        },
      ]
    : [];

  return (
    <Show isLoading={isLoading}>
      {!isLoading && stopData && (
        <Stack gap="md">
          <Card withBorder>
            <Title order={4} mb="md">
              <TbMapPin size={20} style={{ verticalAlign: 'middle' }} /> Stop
              Information
            </Title>
            <Stack gap="xs">
              {stopData.name && (
                <div>
                  <Text size="sm" c="dimmed" fw={500}>
                    Name
                  </Text>
                  <Text size="sm" fw={600}>
                    {stopData.name}
                  </Text>
                </div>
              )}
              <div>
                <Text size="sm" c="dimmed" fw={500}>
                  Address
                </Text>
                <Text size="sm">{stopData.address}</Text>
              </div>
              <div>
                <Text size="sm" c="dimmed" fw={500}>
                  Coordinates
                </Text>
                <Text size="sm" ff="monospace">
                  {stopData.lat}, {stopData.lon}
                </Text>
              </div>
            </Stack>
          </Card>

          <AddressMapView
            addresses={addresses}
            googleMapsApiKey={config.googleMaps.apiKey}
          />
        </Stack>
      )}
    </Show>
  );
}
