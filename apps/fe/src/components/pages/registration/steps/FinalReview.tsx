import React from 'react';
import { Money } from 'ts-money';
import { Box, Checkbox, Divider, Group, Stack, Text } from '@mantine/core';
import { DnwTitle } from '@/components/DnwTitle';
import { AddressInput } from '@/components/fields/text/AddressInput/AddressInput';
import { GeocodedAddress } from '@/components/fields/text/AddressInput/hooks/usePlacesAutocomplete';
import type { ParentInfo } from './ParentInfoStep/ParentInfoStep';
import { ChildInfo, RouteOption } from './StudentInfoStep';

interface FinalReviewProps {
  parentInfo: ParentInfo;
  childrenInfo?: ChildInfo[];
  routeOptionsBySchool: Record<number, RouteOption[]>;
  billingAddress: string;
  billingAddressComponents: GeocodedAddress | null;
  useParentAddress: boolean;
  setUseParentAddress: (value: boolean) => void;
  setBillingAddress: (value: string) => void;
  setBillingAddressComponents: (value: GeocodedAddress | null) => void;
  depositPerChildUnits: number;
}

const HST_RATE = 0.13;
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
  depositPerChildUnits,
}) => {
  // Calculate subtotal with door-to-door fees
  let baseSubtotal = new Money(0, CURRENCY);
  let doorToDoorPerFamilyTotal = new Money(0, CURRENCY);
  let doorToDoorPerStudentTotal = new Money(0, CURRENCY);

  // Track unique families requesting door-to-door (one fee per family even with multiple children)
  const familiesRequestingDoorToDoor = new Set<number>();

  (childrenInfo || []).forEach((child) => {
    const routeOptions = child.school_id
      ? routeOptionsBySchool[child.school_id]
      : [];
    const routeOption = routeOptions?.find(
      (r) => r.id === child.route_option_id,
    );
    if (routeOption) {
      // Base price
      baseSubtotal = baseSubtotal.add(routeOption.price);

      // Door-to-door fees
      if (child.door_to_door_selected && routeOption.is_door_to_door_offered) {
        // Per-family fee (only charge once per family)
        if (
          routeOption.door_to_door_price_per_family_units &&
          !familiesRequestingDoorToDoor.has(1)
        ) {
          const familyFee = new Money(
            routeOption.door_to_door_price_per_family_units,
            CURRENCY,
          );
          doorToDoorPerFamilyTotal = doorToDoorPerFamilyTotal.add(familyFee);
          familiesRequestingDoorToDoor.add(1); // Track that family fee has been added
        }

        // Per-student fee
        if (routeOption.door_to_door_price_per_student_units) {
          const studentFee = new Money(
            routeOption.door_to_door_price_per_student_units,
            CURRENCY,
          );
          doorToDoorPerStudentTotal = doorToDoorPerStudentTotal.add(studentFee);
        }
      }
    }
  });

  const subtotal = baseSubtotal
    .add(doorToDoorPerFamilyTotal)
    .add(doorToDoorPerStudentTotal);

  // HST
  const hst = new Money(Math.round(subtotal.amount * HST_RATE), CURRENCY);
  // Total with HST
  const total = subtotal.add(hst);
  // Deposit (per child)
  const depositPerChild = new Money(depositPerChildUnits, CURRENCY);
  const totalDeposit = depositPerChild.multiply((childrenInfo || []).length);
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
      <DnwTitle order={2}>Final Review</DnwTitle>
      <Box>
        <Stack gap={4}>
          <Group justify="space-between">
            <Text>Base Subtotal</Text>
            <Text>
              {baseSubtotal.getCurrencyInfo().symbol_native}
              {baseSubtotal.toString()}
            </Text>
          </Group>
          {doorToDoorPerFamilyTotal.amount > 0 && (
            <Group justify="space-between">
              <Text c="green">Door-to-Door (Per Family)</Text>
              <Text c="green">
                +{doorToDoorPerFamilyTotal.getCurrencyInfo().symbol_native}
                {doorToDoorPerFamilyTotal.toString()}
              </Text>
            </Group>
          )}
          {doorToDoorPerStudentTotal.amount > 0 && (
            <Group justify="space-between">
              <Text c="green">Door-to-Door (Per Student)</Text>
              <Text c="green">
                +{doorToDoorPerStudentTotal.getCurrencyInfo().symbol_native}
                {doorToDoorPerStudentTotal.toString()}
              </Text>
            </Group>
          )}
          <Divider my="xs" />
          <Group justify="space-between">
            <Text fw={600}>Subtotal (before tax)</Text>
            <Text fw={600}>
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
            <Text fw={600}>Total (with tax)</Text>
            <Text fw={600}>
              {total.getCurrencyInfo().symbol_native}
              {total.toString()}
            </Text>
          </Group>
          <Divider my="xs" />
          <Group justify="space-between">
            <Text>
              Deposit due today (x{(childrenInfo || []).length}{' '}
              {(childrenInfo || []).length > 1 ? 'children' : 'child'})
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
        <DnwTitle order={2}>Billing Address</DnwTitle>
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
