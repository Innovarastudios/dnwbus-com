'use client';

import { useRouter } from 'next/navigation';
import { TbCheck, TbDownload, TbHome } from 'react-icons/tb';
import { Money } from 'ts-money';
import {
  Alert,
  Button,
  Card,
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
  is_door_to_door: boolean;
  schools: { name: string };
  route_options: { name: string; price_units: number; price_currency: string };
}

interface RegistrationConfirmationProps {
  parentName: string;
  submittedAt: string;
  students: Student[];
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

  // Calculate total price
  let totalPrice = 0;
  const currency = students[0]?.route_options?.price_currency || 'USD';

  students.forEach((student) => {
    if (student.route_options) {
      totalPrice += student.route_options.price_units;
    }
  });

  const totalMoney = new Money(totalPrice, currency);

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
          {students.map((student) => (
            <Card key={student.id} withBorder p="md">
              <Group justify="space-between">
                <div>
                  <Text fw={600}>{student.name}</Text>
                  <Text size="sm" c="dimmed">
                    {student.schools.name}
                  </Text>
                  <Text size="sm">
                    Route: {student.route_options.name}
                    {student.is_door_to_door && ' (Door-to-Door)'}
                  </Text>
                </div>
                <Text fw={600}>
                  {new Money(
                    student.route_options.price_units,
                    student.route_options.price_currency,
                  ).toString()}
                </Text>
              </Group>
            </Card>
          ))}
        </Stack>

        <Card withBorder p="lg" className={classes.totalCard}>
          <Group justify="space-between">
            <Text size="lg" fw={600}>
              Total Amount
            </Text>
            <Text size="xl" fw={700} c="schoolBusYellow.6">
              {totalMoney.toString()}
            </Text>
          </Group>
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
