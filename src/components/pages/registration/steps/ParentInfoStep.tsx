import React from 'react';
import { Group, Stack, TextInput } from '@mantine/core';
import { AddressInput } from '@/components/fields/text/AddressInput/AddressInput';
import { StructuredAddress } from '@/components/fields/text/AddressInput/utils/googlemaps';
import { PrefixSelect } from '@/components/fields/text/PrefixSelect';

export interface ParentInfo {
  prefix: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  address: string;
  address_components: StructuredAddress | null;
}

interface ParentInfoStepProps {
  value: ParentInfo;
  onChange: (value: ParentInfo) => void;
}

export function ParentInfoStep({ value, onChange }: ParentInfoStepProps) {
  return (
    <Stack>
      <Group grow>
        <PrefixSelect
          label="Prefix"
          placeholder="Select prefix"
          value={value.prefix || null}
          onChange={(prefix) => onChange({ ...value, prefix: prefix || '' })}
        />
        <TextInput
          label="First Name"
          placeholder="Enter first name"
          value={value.first_name}
          onChange={(e) => onChange({ ...value, first_name: e.target.value })}
        />
        <TextInput
          label="Last Name"
          placeholder="Enter last name"
          value={value.last_name}
          onChange={(e) => onChange({ ...value, last_name: e.target.value })}
        />
      </Group>
      <TextInput
        label="Email Address"
        placeholder="Enter email address"
        disabled
        type="email"
        value={value.email}
        onChange={(e) => onChange({ ...value, email: e.target.value })}
      />
      <TextInput
        label="Phone Number"
        placeholder="Enter phone number"
        type="tel"
        value={value.phone_number}
        onChange={(e) => onChange({ ...value, phone_number: e.target.value })}
      />
      <AddressInput
        value={value.address}
        onChange={(address) => onChange({ ...value, address })}
        onSelect={(address) =>
          onChange({ ...value, address_components: address })
        }
      />
    </Stack>
  );
}
