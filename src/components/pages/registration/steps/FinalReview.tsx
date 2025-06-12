import React from 'react';
import { Money } from 'ts-money';
import {
  Box,
  Checkbox,
  Divider,
  Group,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { AddressInput } from '@/components/fields/text/AddressInput/AddressInput';
import { GeocodedAddress } from '@/components/fields/text/AddressInput/hooks/usePlacesAutocomplete';
import { ChildInfo, RouteOption, SchoolOption } from './StudentInfoStep';

interface FinalReviewProps {
  parentInfo: Record<string, unknown>;
  childrenInfo: ChildInfo[];
  schools: SchoolOption[];
  routeOptionsBySchool: Record<number, RouteOption[]>;
  billingAddress: string;
  billingAddressComponents: GeocodedAddress | null;
  useParentAddress: boolean;
  setUseParentAddress: (value: boolean) => void;
  setBillingAddress: (value: string) => void;
  setBillingAddressComponents: (value: GeocodedAddress | null) => void;
}

const HST_RATE = 0.13;
const DEPOSIT_PER_CHILD = 10000; // $100.00 in cents
const LATE_FEE = 15000; // $150.00 in cents
const CURRENCY = 'CAD';
const IS_LATE = false; // TODO: Replace with real logic

export const FinalReview: React.FC<FinalReviewProps> = ({
  parentInfo,
  childrenInfo,
  routeOptionsBySchool,
  billingAddress,
  billingAddressComponents,
  useParentAddress,
  setUseParentAddress,
  setBillingAddress,
  setBillingAddressComponents,
}) => {
  // Calculate subtotal
  let subtotal = new Money(0, CURRENCY);
  childrenInfo.forEach((child) => {
    const routeOptions = child.school_id
      ? routeOptionsBySchool[child.school_id]
      : [];
    const routeOption = routeOptions?.find(
      (r) => r.id === child.route_option_id,
    );
    if (routeOption) {
      subtotal = subtotal.add(routeOption.price);
    }
  });

  // HST
  const hst = new Money(Math.round(subtotal.amount * HST_RATE), CURRENCY);
  // Total with HST
  const total = subtotal.add(hst);
  // Deposit (per child)
  const depositPerChild = new Money(DEPOSIT_PER_CHILD, CURRENCY);
  const totalDeposit = depositPerChild.multiply(childrenInfo.length);
  // Late fee (if applicable)
  const lateFee = IS_LATE
    ? new Money(LATE_FEE, CURRENCY)
    : new Money(0, CURRENCY);
  // Due today = deposit + late fee
  const dueToday = totalDeposit.add(lateFee);
  // Remaining after deposit/late fee
  const remaining = total.subtract(dueToday);
  // 10 monthly payments
  const monthlyPayment = new Money(Math.ceil(remaining.amount / 10), CURRENCY);

  return (
    <Stack>
      <Title order={2}>Final Review</Title>
      <Box>
        <Stack gap={4}>
          <Group justify="space-between">
            <Text>Subtotal (before tax)</Text>
            <Text>
              {subtotal.getCurrencyInfo().symbol_native}
              {subtotal.toString()}
            </Text>
          </Group>
          <Group justify="space-between">
            <Text>HST (13%)</Text>
            <Text>
              {hst.getCurrencyInfo().symbol_native}
              {hst.toString()}
            </Text>
          </Group>
          <Group justify="space-between">
            <Text>Total (with tax)</Text>
            <Text>
              {total.getCurrencyInfo().symbol_native}
              {total.toString()}
            </Text>
          </Group>
          <Divider my="xs" />
          <Group justify="space-between">
            <Text>
              Deposit due today (x{childrenInfo.length}{' '}
              {childrenInfo.length > 1 ? 'children' : 'child'})
            </Text>
            <Text>
              {depositPerChild.getCurrencyInfo().symbol_native}
              {depositPerChild.toString()}
            </Text>
          </Group>
          {IS_LATE && (
            <Group justify="space-between">
              <Text>+ Late registration fee</Text>
              <Text>
                {lateFee.getCurrencyInfo().symbol_native}
                {lateFee.toString()}
              </Text>
            </Group>
          )}
          <Group justify="space-between">
            <Text>
              <b>Due Today</b>
            </Text>
            <Text>
              <b>
                {dueToday.getCurrencyInfo().symbol_native}
                {dueToday.toString()}
              </b>
            </Text>
          </Group>
          <Divider my="xs" />
          <Group justify="space-between">
            <Text>Remaining balance</Text>
            <Text>
              {remaining.getCurrencyInfo().symbol_native}
              {remaining.toString()}
            </Text>
          </Group>
          <Group justify="space-between">
            <Text>Monthly payment (10x)</Text>
            <Text>
              {monthlyPayment.getCurrencyInfo().symbol_native}
              {monthlyPayment.toString()}
            </Text>
          </Group>
        </Stack>
      </Box>
      <Divider my="md" />
      <Box>
        <Title order={2}>Billing Address</Title>
        <Text my="md">
          Please enter your billing address. This is where we will send any
          invoices, receipts, and tax documents.
        </Text>

        <Checkbox
          label="Use my residential address"
          checked={useParentAddress}
          onChange={(e) => setUseParentAddress(e.target.checked)}
        />

        <AddressInput
          value={
            useParentAddress ? (parentInfo.address as string) : billingAddress
          }
          onChange={setBillingAddress}
          onSelect={setBillingAddressComponents}
          disabled={useParentAddress}
        />
        {billingAddressComponents && (
          <Text size="sm" c="dimmed" mt={4}>
            {billingAddressComponents.addressLine1},{' '}
            {billingAddressComponents.city}, {billingAddressComponents.state}{' '}
            {billingAddressComponents.zip}
          </Text>
        )}
      </Box>
    </Stack>
  );
};
