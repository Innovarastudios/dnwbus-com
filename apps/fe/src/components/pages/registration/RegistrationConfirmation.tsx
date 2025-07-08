'use client';

import { useRouter } from 'next/navigation';
import { TbCheck, TbDownload, TbHome } from 'react-icons/tb';
import { Money } from 'ts-money';
import {
  Alert,
  Button,
  Card,
  Divider,
  Group,
  Paper,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { DnwTitle } from '@/components/DnwTitle';
import classes from './RegistrationConfirmation.module.css';

interface Student {
  id: number;
  name: string;
  school_id: number;
  route_option_id: number;
  requested_door_to_door: boolean;
  schools: { name: string };
  route_options: {
    name: string;
    price_units: number;
    price_currency: string;
    is_door_to_door_offered?: boolean;
    door_to_door_price_per_family_units?: number;
    door_to_door_price_per_student_units?: number;
  };
}

interface RegistrationConfirmationProps {
  parentName: string;
  submittedAt: string;
  students?: Student[];
  userEmail: string;
}

export const RegistrationConfirmation = ({
  parentName,
  submittedAt,
  students,
  userEmail,
}: RegistrationConfirmationProps) => {
  const router = useRouter();

  const submittedDate = new Date(submittedAt);
  const formattedDate = submittedDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  // Calculate total price including door-to-door fees
  let subtotal = 0;
  const currency =
    (students && students[0])?.route_options?.price_currency || 'USD';
  const TAX_RATE = 0.13; // 13% tax

  // Track which routes have already had the per-family fee applied
  const routesWithFamilyFeeApplied = new Set<number>();

  (students || []).forEach((student) => {
    if (student.route_options) {
      // Add base route price
      subtotal += student.route_options.price_units;

      // Add door-to-door fees if applicable
      if (
        student.requested_door_to_door &&
        student.route_options.is_door_to_door_offered
      ) {
        // Add per-student fee
        subtotal +=
          student.route_options.door_to_door_price_per_student_units || 0;

        // Add per-family fee only once per route
        if (!routesWithFamilyFeeApplied.has(student.route_option_id)) {
          subtotal +=
            student.route_options.door_to_door_price_per_family_units || 0;
          routesWithFamilyFeeApplied.add(student.route_option_id);
        }
      }
    }
  });

  const subtotalMoney = new Money(subtotal, currency);
  const taxAmount = subtotalMoney.multiply(TAX_RATE);
  const totalWithTax = subtotalMoney.add(taxAmount);

  return (
    <Stack p="md" h="100%" className={classes.container}>
      <Paper className={classes.confirmationCard}>
        <Stack align="center" mb="xl">
          <div className={classes.successIcon}>
            <TbCheck size={48} />
          </div>
          <DnwTitle size="xl" className={classes.title}>
            Registration Submitted Successfully!
          </DnwTitle>
          <Text size="lg" c="dimmed" ta="center">
            Thank you for completing your school bus registration
          </Text>
        </Stack>

        <Alert variant="filled" color="green" icon={<TbCheck />} mb="xl">
          A confirmation email has been sent to {userEmail}
        </Alert>

        <Card withBorder p="lg" mb="xl">
          <Stack gap="md">
            <div>
              <Text size="sm" c="dimmed">
                Submitted on
              </Text>
              <Text fw={500}>{formattedDate}</Text>
            </div>

            <div>
              <Text size="sm" c="dimmed">
                Parent/Guardian
              </Text>
              <Text fw={500}>{parentName}</Text>
            </div>

            <div>
              <Text size="sm" c="dimmed">
                School Year
              </Text>
              <Text fw={500}>2025-2026</Text>
            </div>
          </Stack>
        </Card>

        <Title order={3} mb="md">
          Registered Students
        </Title>

        <Stack gap="md" mb="xl">
          {(students || []).map((student, index) => {
            // Calculate individual student price including door-to-door
            let studentPrice = student.route_options.price_units;

            // Check if this is the first student on this route (for per-family fee)
            const isFirstOnRoute = (students || [])
              .slice(0, index)
              .every((s) => s.route_option_id !== student.route_option_id);

            if (
              student.requested_door_to_door &&
              student.route_options.is_door_to_door_offered
            ) {
              // Add per-student fee
              studentPrice +=
                student.route_options.door_to_door_price_per_student_units || 0;

              if (isFirstOnRoute) {
                studentPrice +=
                  student.route_options.door_to_door_price_per_family_units ||
                  0;
              }
            }

            return (
              <Card key={student.id} withBorder p="md">
                <Group justify="space-between">
                  <div>
                    <Text fw={600}>{student.name}</Text>
                    <Text size="sm" c="dimmed">
                      {student.schools.name}
                    </Text>
                    <Text size="sm">
                      Route: {student.route_options.name}
                      {student.requested_door_to_door && ' (Door-to-Door)'}
                    </Text>
                  </div>
                  <Stack gap={2} align="flex-end">
                    {student.requested_door_to_door &&
                    student.route_options.is_door_to_door_offered ? (
                      <>
                        <Text size="sm" c="dimmed">
                          Base Route:{' '}
                          {new Money(
                            student.route_options.price_units,
                            student.route_options.price_currency,
                          ).toString()}
                        </Text>
                        {isFirstOnRoute ? (
                          <Text size="sm" c="dimmed">
                            DTD Price (first child):{' '}
                            {new Money(
                              (student.route_options
                                .door_to_door_price_per_student_units || 0) +
                                (student.route_options
                                  .door_to_door_price_per_family_units || 0),
                              student.route_options.price_currency,
                            ).toString()}
                          </Text>
                        ) : (
                          <Text size="sm" c="dimmed">
                            DTD Price (multi-child rate):{' '}
                            {new Money(
                              student.route_options
                                .door_to_door_price_per_student_units || 0,
                              student.route_options.price_currency,
                            ).toString()}
                          </Text>
                        )}
                        <Divider size="xs" style={{ width: '100%' }} />
                        <Text fw={600}>
                          Total:{' '}
                          {new Money(
                            studentPrice,
                            student.route_options.price_currency,
                          ).toString()}
                        </Text>
                      </>
                    ) : (
                      <Text fw={600}>
                        {new Money(
                          studentPrice,
                          student.route_options.price_currency,
                        ).toString()}
                      </Text>
                    )}
                  </Stack>
                </Group>
              </Card>
            );
          })}
        </Stack>

        <Card withBorder p="lg" className={classes.totalCard}>
          <Stack gap="sm">
            <Group justify="space-between">
              <Text size="md">Subtotal</Text>
              <Text size="md">{subtotalMoney.toString()}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="md">Tax (13%)</Text>
              <Text size="md">{taxAmount.toString()}</Text>
            </Group>
            <Divider />
            <Group justify="space-between">
              <Text size="lg" fw={600}>
                Total Amount
              </Text>
              <Text size="xl" fw={700} c="schoolBusYellow.6">
                {totalWithTax.toString()}
              </Text>
            </Group>
          </Stack>
        </Card>

        <Stack gap="md" mt="xl">
          <Text size="sm" c="dimmed" ta="center">
            You will receive payment instructions via email. Please check your
            inbox for further details.
          </Text>

          <Group justify="center" mt="lg">
            <Button
              leftSection={<TbHome />}
              variant="default"
              onClick={() => router.push('/portal')}
            >
              Back to Portal
            </Button>
            <Button
              leftSection={<TbDownload />}
              variant="filled"
              color="schoolBusYellow"
              onClick={() => window.print()}
            >
              Print Confirmation
            </Button>
          </Group>
        </Stack>
      </Paper>
    </Stack>
  );
};
