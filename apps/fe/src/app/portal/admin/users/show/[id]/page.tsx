'use client';

import { useEffect, useState } from 'react';
import { useList, useShow } from '@refinedev/core';
import { SiQuickbooks } from 'react-icons/si';
import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Group,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
  Tooltip,
} from '@mantine/core';
import { Show } from '@/components/admin';
import { AddressMapView } from '@/components/admin/AddressMapView';
import { config } from '@/lib/config';
import { getOrCreateClient } from '@/lib/supabase/client';
import { IUser } from '@/types/admin';

interface AddressData {
  id: number;
  user_id: string;
  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  state?: string | null;
  zip?: string | null;
  country?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  address_type?: string;
}

export default function UserShow() {
  const {
    query: { data, isLoading },
  } = useShow<IUser>();
  const [addresses, setAddresses] = useState<AddressData[]>([]);
  const [quickbooksSettings, setQuickbooksSettings] = useState<{
    environment: string;
    companyId: string;
  } | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const record = data?.data;

  // Fetch registration forms for this user
  const { data: registrationsData, isLoading: registrationsLoading } = useList({
    resource: 'registrations_admin_view',
    filters: [
      {
        field: 'user_id',
        operator: 'eq',
        value: record?.id,
      },
    ],
    pagination: { mode: 'off' },
    queryOptions: {
      enabled: !!record?.id,
    },
  });

  // Fetch user addresses
  useEffect(() => {
    const fetchAddresses = async () => {
      if (!record?.id) return;

      try {
        const supabase = getOrCreateClient();
        const { data, error } = await supabase
          .from('addresses')
          .select('*')
          .eq('user_id', record.id)
          .order('address_type');

        if (error) {
          console.error('Error fetching addresses:', error);
        } else {
          setAddresses(data || []);
        }
      } catch (error) {
        console.error('Error fetching addresses:', error);
      }
    };

    fetchAddresses();
  }, [record?.id]);

  // Fetch QuickBooks settings
  useEffect(() => {
    fetch('/api/admin/quickbooks/status')
      .then((res) => res.json())
      .then((data) => {
        if (data.connected && data.companyId) {
          setQuickbooksSettings({
            environment: data.environment,
            companyId: data.companyId,
          });
        }
      })
      .catch((err) =>
        console.error('Error fetching QuickBooks settings:', err),
      );
  }, []);

  const handleSyncToQuickBooks = async () => {
    if (!record?.id) return;

    setSyncing(true);
    setSyncError(null);

    try {
      const response = await fetch('/api/admin/quickbooks/sync-one', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId: record.id }),
      });

      const result = await response.json();

      if (result.success) {
        // Reload the page to show updated sync status
        window.location.reload();
      } else {
        setSyncError(result.message || 'Failed to sync to QuickBooks');
      }
    } catch (err) {
      setSyncError('Failed to sync to QuickBooks');
      console.error('Error syncing to QuickBooks:', err);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <Show isLoading={isLoading}>
      {record && (
        <Stack gap="lg">
          {/* User Information */}
          <Card withBorder>
            <Title order={4} mb="md">
              User Information
            </Title>
            <SimpleGrid cols={2} spacing="md">
              <div>
                <Text size="sm" c="dimmed">
                  Name
                </Text>
                <Text fw={500}>
                  {record.prefix} {record.first_name} {record.last_name}
                </Text>
              </div>
              <div>
                <Text size="sm" c="dimmed">
                  Email
                </Text>
                <Text fw={500}>{record.email}</Text>
              </div>
              <div>
                <Text size="sm" c="dimmed">
                  Phone Number
                </Text>
                <Text fw={500}>{record.phone_number || 'Not provided'}</Text>
              </div>
              <div>
                <Text size="sm" c="dimmed">
                  User ID
                </Text>
                <Text fw={500} size="sm">
                  {record.id}
                </Text>
              </div>
              <div>
                <Text size="sm" c="dimmed">
                  Roles
                </Text>
                <Text fw={500}>{record.roles?.join(', ') || 'No roles'}</Text>
              </div>
              <div>
                <Text size="sm" c="dimmed">
                  QuickBooks
                </Text>
                {record.quickbooks_customer_id && quickbooksSettings ? (
                  <Tooltip label="View in QuickBooks">
                    <Group
                      gap="xs"
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        const baseUrl =
                          quickbooksSettings.environment === 'sandbox'
                            ? 'https://sandbox.qbo.intuit.com'
                            : 'https://qbo.intuit.com';
                        const url = `${baseUrl}/app/customerdetail?nameId=${record.quickbooks_customer_id}`;
                        window.open(url, '_blank');
                      }}
                    >
                      <ActionIcon size="sm" variant="subtle" color="green">
                        <SiQuickbooks size={16} />
                      </ActionIcon>
                      <Text fw={500} c="green">
                        Synced
                      </Text>
                    </Group>
                  </Tooltip>
                ) : quickbooksSettings ? (
                  <Stack gap="xs">
                    <Group gap="xs">
                      <Text fw={500} c="dimmed">
                        Not synced
                      </Text>
                      <Button
                        size="xs"
                        variant="light"
                        color="green"
                        loading={syncing}
                        leftSection={<SiQuickbooks size={14} />}
                        onClick={handleSyncToQuickBooks}
                      >
                        Sync Now
                      </Button>
                    </Group>
                    {syncError && (
                      <Text size="xs" c="red">
                        {syncError}
                      </Text>
                    )}
                  </Stack>
                ) : (
                  <Text fw={500} c="dimmed">
                    QuickBooks not connected
                  </Text>
                )}
              </div>
            </SimpleGrid>
          </Card>

          {/* Address Information */}
          <AddressMapView
            addresses={addresses}
            googleMapsApiKey={config.googleMaps.apiKey}
          />

          {/* Registration Forms */}
          <Card withBorder>
            <Title order={4} mb="md">
              Registration Forms
            </Title>
            {registrationsLoading ? (
              <Text c="dimmed">Loading registrations...</Text>
            ) : registrationsData?.data && registrationsData.data.length > 0 ? (
              <Table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>School Year</th>
                    <th>Status</th>
                    <th>Students</th>
                    <th>Submitted At</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {registrationsData.data.map((registration) => (
                    <tr key={registration.id}>
                      <td>{registration.id}</td>
                      <td>{registration.school_year}</td>
                      <td>
                        <Badge
                          color={
                            registration.status === 'Submitted'
                              ? 'green'
                              : 'yellow'
                          }
                          variant="filled"
                        >
                          {registration.status}
                        </Badge>
                      </td>
                      <td>{registration.student_count || 0}</td>
                      <td>
                        {registration.submitted_at
                          ? new Date(
                              registration.submitted_at,
                            ).toLocaleDateString()
                          : 'Not submitted'}
                      </td>
                      <td>
                        <Button
                          size="xs"
                          variant="light"
                          component="a"
                          href={`/portal/admin/registrations/show/${registration.id}`}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            ) : (
              <Text c="dimmed">No registration forms found for this user.</Text>
            )}
          </Card>
        </Stack>
      )}
    </Show>
  );
}
