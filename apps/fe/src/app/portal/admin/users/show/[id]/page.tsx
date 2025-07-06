'use client';

import { useList, useShow } from '@refinedev/core';
import { useEffect, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Group,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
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
  const [addressLoading, setAddressLoading] = useState(false);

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

      setAddressLoading(true);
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
      } finally {
        setAddressLoading(false);
      }
    };

    fetchAddresses();
  }, [record?.id]);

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
                  {registrationsData.data.map((registration: any) => (
                    <tr key={registration.id}>
                      <td>{registration.id}</td>
                      <td>{registration.school_year}</td>
                      <td>
                        <Badge 
                          color={registration.status === 'Submitted' ? 'green' : 'yellow'}
                          variant="filled"
                        >
                          {registration.status}
                        </Badge>
                      </td>
                      <td>{registration.student_count || 0}</td>
                      <td>
                        {registration.submitted_at 
                          ? new Date(registration.submitted_at).toLocaleDateString()
                          : 'Not submitted'
                        }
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
