'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useList, useShow, useUpdate } from '@refinedev/core';
import { TbFileInvoice } from 'react-icons/tb';
import {
  Badge,
  Button,
  Card,
  Divider,
  Group,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { Show } from '@/components/admin';
import { AddressMapView } from '@/components/admin/AddressMapView';
import { RegistrationCostBreakdown } from '@/components/admin/RegistrationCostBreakdown';
import { config } from '@/lib/config';
import { getOrCreateClient } from '@/lib/supabase/client';
import { IRegistrationAdminView } from '@/types/registration';

interface RouteOptionData {
  id: string;
  name: string;
  price_units: number;
  door_to_door_price_per_family_units?: number;
  door_to_door_price_per_student_units?: number;
}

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

export default function RegistrationShow() {
  const router = useRouter();
  const { queryResult } = useShow<IRegistrationAdminView>({
    resource: 'registrations_admin_view',
  });
  const { data, isLoading } = queryResult;
  const record = data?.data;
  const [addresses, setAddresses] = useState<AddressData[]>([]);
  const [depositPerChildUnits, setDepositPerChildUnits] = useState<number>(0);

  const { mutate: updateRegistration } = useUpdate();

  // Fetch route options for cost calculation
  const { data: routeOptionsData } = useList({
    resource: 'route_options',
    pagination: { mode: 'off' },
  });

  // Fetch school year deposit amount
  useEffect(() => {
    const fetchSchoolYear = async () => {
      if (!record?.school_year) return;

      try {
        const supabase = getOrCreateClient();
        const { data, error } = await supabase
          .from('school_years')
          .select('deposit_per_child_units')
          .eq('id', record.school_year)
          .single();

        if (error) {
          console.error('Error fetching school year:', error);
        } else {
          setDepositPerChildUnits(data.deposit_per_child_units);
        }
      } catch (error) {
        console.error('Error fetching school year:', error);
      }
    };

    fetchSchoolYear();
  }, [record?.school_year]);

  // Fetch user addresses
  useEffect(() => {
    const fetchAddresses = async () => {
      if (!record?.user_id) return;

      try {
        const supabase = getOrCreateClient();
        const { data, error } = await supabase
          .from('addresses')
          .select('*')
          .eq('user_id', record.user_id)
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
  }, [record?.user_id]);

  const getStatusColor = (status: string) => {
    const colors = {
      Submitted: 'green',
      'Payment Policy Accepted': 'blue',
      'Terms Accepted': 'cyan',
      'In Progress': 'yellow',
    };
    return colors[status as keyof typeof colors] || 'gray';
  };

  const formatDate = (date: string | null) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString();
  };

  const handleUnlockRegistration = () => {
    if (!record) return;

    updateRegistration(
      {
        resource: 'registration_forms',
        id: record.id,
        values: { submitted_at: null },
        mutationMode: 'optimistic',
      },
      {
        onSuccess: () => {
          queryResult.refetch();
        },
      },
    );
  };

  return (
    <Show isLoading={isLoading}>
      {record && (
        <Stack gap="lg">
          {/* Header with Status */}
          <Group justify="space-between" align="center">
            <Title order={2}>Registration #{record.id}</Title>
            <Group>
              <Badge
                size="lg"
                color={getStatusColor(record.status)}
                variant="filled"
              >
                {record.status}
              </Badge>
              <Button
                variant="filled"
                onClick={() =>
                  router.push(`/portal/admin/registrations/edit/${record.id}`)
                }
              >
                Edit Registration
              </Button>
              <Button
                variant="light"
                leftSection={<TbFileInvoice size={16} />}
                onClick={() =>
                  router.push(
                    `/portal/admin/registrations/show/${record.id}/invoices`,
                  )
                }
              >
                Invoices
              </Button>
              {record.status === 'Submitted' && (
                <Button
                  variant="light"
                  color="yellow"
                  onClick={handleUnlockRegistration}
                >
                  Unlock for Editing
                </Button>
              )}
            </Group>
          </Group>

          {/* Parent Information */}
          <Card withBorder>
            <Title order={4} mb="md">
              Parent Information
            </Title>
            <SimpleGrid cols={2} spacing="md">
              <div>
                <Text size="sm" c="dimmed">
                  Name
                </Text>
                <Text fw={500}>{record.parent_full_name}</Text>
              </div>
              <div>
                <Text size="sm" c="dimmed">
                  Email
                </Text>
                <Text fw={500}>{record.parent_email}</Text>
              </div>
              <div>
                <Text size="sm" c="dimmed">
                  Phone
                </Text>
                <Text fw={500}>{record.parent_phone}</Text>
              </div>
              <div>
                <Text size="sm" c="dimmed">
                  User ID
                </Text>
                <Text
                  fw={500}
                  size="sm"
                  component="a"
                  href={`/portal/admin/users/show/${record.user_id}`}
                  style={{ color: 'inherit', textDecoration: 'underline' }}
                >
                  {record.user_id}
                </Text>
              </div>
            </SimpleGrid>
          </Card>

          {/* Address Information */}
          <AddressMapView
            addresses={addresses}
            googleMapsApiKey={config.googleMaps.apiKey}
          />

          {/* Registration Details */}
          <Card withBorder>
            <Title order={4} mb="md">
              Registration Details
            </Title>
            <SimpleGrid cols={2} spacing="md">
              <div>
                <Text size="sm" c="dimmed">
                  School Year
                </Text>
                <Text fw={500}>{record.school_year}</Text>
              </div>
              <div>
                <Text size="sm" c="dimmed">
                  Created At
                </Text>
                <Text fw={500}>{formatDate(record.created_at)}</Text>
              </div>
              <div>
                <Text size="sm" c="dimmed">
                  Submitted At
                </Text>
                <Text fw={500}>{formatDate(record.submitted_at)}</Text>
              </div>
              <div>
                <Text size="sm" c="dimmed">
                  Terms Accepted
                </Text>
                <Text fw={500}>{formatDate(record.terms_accepted_at)}</Text>
              </div>
              <div>
                <Text size="sm" c="dimmed">
                  Payment Policy Accepted
                </Text>
                <Text fw={500}>
                  {formatDate(record.payment_policy_accepted_at)}
                </Text>
              </div>
            </SimpleGrid>
          </Card>

          {/* Cost Breakdown */}
          {routeOptionsData && (
            <RegistrationCostBreakdown
              registration={record}
              routeOptions={routeOptionsData.data as RouteOptionData[]}
              depositPerChildUnits={depositPerChildUnits}
            />
          )}

          {/* Students */}
          <Card withBorder>
            <Title order={4} mb="md">
              Students ({record.student_count})
            </Title>
            {record.students && record.students.length > 0 ? (
              <Table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Grade</th>
                    <th>School</th>
                    <th>Route Option</th>
                    <th>Door-to-Door</th>
                  </tr>
                </thead>
                <tbody>
                  {record.students.map((student) => (
                    <tr key={student.id}>
                      <td>{student.name}</td>
                      <td>{student.age}</td>
                      <td>{student.grade}</td>
                      <td>{student.school_name}</td>
                      <td>{student.route_option_name}</td>
                      <td>
                        {student.door_to_door_requested ? (
                          <Badge color="green" variant="light">
                            Yes
                          </Badge>
                        ) : (
                          <Badge color="gray" variant="light">
                            No
                          </Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            ) : (
              <Text c="dimmed">No students registered</Text>
            )}

            {/* Door-to-Door Addresses */}
            {record.students?.some(
              (s) => s.door_to_door_requested && s.door_to_door_pickup_address,
            ) && (
              <>
                <Divider my="md" />
                <Title order={5} mb="sm">
                  Door-to-Door Pickup Addresses
                </Title>
                <Stack gap="xs">
                  {record.students
                    .filter(
                      (s) =>
                        s.door_to_door_requested &&
                        s.door_to_door_pickup_address,
                    )
                    .map((student) => (
                      <Group key={student.id} gap="sm">
                        <Text fw={500}>{student.name}:</Text>
                        <Text size="sm">
                          {student.door_to_door_pickup_address}
                        </Text>
                      </Group>
                    ))}
                </Stack>
              </>
            )}

            {/* Preferred Stops */}
            {record.students?.some(
              (s) => s.preferred_stops && s.preferred_stops.length > 0,
            ) && (
              <>
                <Divider my="md" />
                <Title order={5} mb="sm">
                  Preferred Stops
                </Title>
                <Stack gap="xs">
                  {record.students
                    .filter(
                      (s) => s.preferred_stops && s.preferred_stops.length > 0,
                    )
                    .map((student) => (
                      <div key={student.id}>
                        <Text fw={500} mb={4}>
                          {student.name}:
                        </Text>
                        <Stack gap={4} pl="md">
                          {student.preferred_stops!.map((ps) => (
                            <Group key={ps.route_run_id} gap="sm">
                              <Badge
                                size="sm"
                                color={
                                  ps.route_time === 'am'
                                    ? 'blue'
                                    : ps.route_time === 'pm'
                                      ? 'orange'
                                      : 'grape'
                                }
                              >
                                {ps.route_time.toUpperCase()}
                              </Badge>
                              <Text size="sm">{ps.stop_address}</Text>
                            </Group>
                          ))}
                        </Stack>
                      </div>
                    ))}
                </Stack>
              </>
            )}
          </Card>
        </Stack>
      )}
    </Show>
  );
}
