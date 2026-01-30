'use client';

import React from 'react';
import { FaCcAmex, FaCcVisa } from 'react-icons/fa';
import {
  TbAlertCircle,
  TbCalendarDue,
  TbCheck,
  TbCreditCard,
  TbInfoCircle,
  TbMail,
} from 'react-icons/tb';
import {
  Alert,
  Box,
  Checkbox,
  Divider,
  Group,
  List,
  Paper,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { DnwTitle } from '@/components/DnwTitle';
import { MoneyView } from '@/components/MoneyView';
import { InteracLogo } from './InteracLogo';
import { MastercardLogo } from './MastercardLogo';

interface PaymentPolicyStepProps {
  acknowledged: boolean;
  onAcknowledgeChange: (acknowledged: boolean) => void;
  depositPerChildUnits: number;
}

export function PaymentPolicyStep({
  acknowledged,
  onAcknowledgeChange,
  depositPerChildUnits,
}: PaymentPolicyStepProps) {
  return (
    <Stack gap="lg">
      {/* Header */}
      <Box>
        <DnwTitle order={2} mb="xs">
          Payment & Registration Details
        </DnwTitle>
        <Text size="sm" c="dimmed">
          Please review and acknowledge the following payment and registration
          policies
        </Text>
      </Box>

      {/* Deposit Information */}
      <Paper shadow="sm" p="lg" radius="md" withBorder>
        <Group mb="md">
          <ThemeIcon size="lg" radius="md" color="schoolBusYellow">
            <TbCalendarDue size={24} />
          </ThemeIcon>
          <Box>
            <Text fw={600} size="lg">
              Registration Deposit
            </Text>
            <Text size="sm" c="dimmed">
              Required to finalize registration
            </Text>
          </Box>
        </Group>

        <Stack gap="md">
          <Alert
            icon={<TbInfoCircle size={20} />}
            color="schoolBusYellow"
            variant="light"
          >
            <Text size="sm">
              <strong>
                <MoneyView value={depositPerChildUnits} span /> deposit per
                child
              </strong>{' '}
              is required to finalize registration
            </Text>
          </Alert>

          <Box>
            <Group gap="xs" mb="xs">
              <ThemeIcon size="sm" radius="xl" color="green">
                <TbCheck size={14} />
              </ThemeIcon>
              <Text size="sm">
                Deposit will be applied to your balance if paid by{' '}
                <strong>July 15</strong>
              </Text>
            </Group>

            <Group gap="xs" align="flex-start">
              <ThemeIcon size="sm" radius="xl" color="stopSignRed">
                <TbAlertCircle size={14} />
              </ThemeIcon>
              <Text size="sm">
                After July 15, a{' '}
                <strong>
                  <MoneyView value={15000} span /> registration fee per family
                </strong>{' '}
                applies
              </Text>
            </Group>
          </Box>
        </Stack>
      </Paper>

      {/* Payment Methods */}
      <Paper shadow="sm" p="lg" radius="md" withBorder>
        <Group mb="md">
          <ThemeIcon size="lg" radius="md" color="schoolBusYellow">
            <TbCreditCard size={24} />
          </ThemeIcon>
          <Box>
            <Text fw={600} size="lg">
              Payment Methods
            </Text>
            <Text size="sm" c="dimmed">
              Payments accepted over 10 months
            </Text>
          </Box>
        </Group>

        <List spacing="sm" size="sm" center>
          <List.Item
            icon={
              <ThemeIcon color="schoolBusYellow" size={24} radius="xl">
                <TbMail size={16} />
              </ThemeIcon>
            }
          >
            <Group gap="xs" align="center">
              <Text fw={500}>Interac e-Transfer</Text>
              <InteracLogo size={20} />
            </Group>
            <Text size="xs" c="dimmed">
              No additional fees
            </Text>
          </List.Item>

          <List.Item
            icon={
              <ThemeIcon color="schoolBusYellow" size={24} radius="xl">
                <TbCalendarDue size={16} />
              </ThemeIcon>
            }
          >
            <Text fw={500}>Post-dated checks</Text>
            <Text size="xs" c="dimmed">
              Dated to the 1st of each month
            </Text>
          </List.Item>

          <List.Item
            icon={
              <ThemeIcon color="schoolBusYellow" size={24} radius="xl">
                <TbCreditCard size={16} />
              </ThemeIcon>
            }
          >
            <Text fw={500}>Credit card</Text>
            <Group gap="sm" mt={4} align="center">
              <FaCcVisa size={32} color="#1A1F71" />
              <MastercardLogo size={30} />
              <FaCcAmex size={32} color="#016FD0" />
            </Group>
            <Alert
              mt="xs"
              p="xs"
              color="stopSignRed"
              variant="light"
              icon={<TbInfoCircle size={14} />}
            >
              <Text size="xs">
                2.4% surcharge applies to credit card payments
              </Text>
            </Alert>
          </List.Item>
        </List>
      </Paper>

      {/* Important Notes */}
      <Paper shadow="sm" p="lg" radius="md" bg="gray.0">
        <Text fw={600} mb="sm">
          Important Notes:
        </Text>
        <List spacing="xs" size="sm">
          <List.Item>
            Payments are spread over 10 months (September - June)
          </List.Item>
          <List.Item>First payment is due September 1st</List.Item>
          <List.Item>Late payments may result in service suspension</List.Item>
          <List.Item>
            All fees are non-refundable except in cases of service cancellation
            by DNW
          </List.Item>
        </List>
      </Paper>

      <Divider />

      {/* Acknowledgment */}
      <Paper shadow="sm" p="lg" radius="md" withBorder>
        <Checkbox
          checked={acknowledged}
          onChange={(event) => onAcknowledgeChange(event.currentTarget.checked)}
          label={
            <Text>
              I have read and understand the payment and registration policies
              outlined above
            </Text>
          }
          size="md"
          color="schoolBusYellow"
        />
      </Paper>
    </Stack>
  );
}
