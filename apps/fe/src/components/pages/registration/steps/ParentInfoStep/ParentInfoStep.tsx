import React, { Dispatch, SetStateAction } from 'react';
import { Group, Stack } from '@mantine/core';
import { AddressInput } from '@/components/fields/text/AddressInput/AddressInput';
import { GeocodedAddress } from '@/components/fields/text/AddressInput/hooks/usePlacesAutocomplete';
import { PrefixSelect } from '@/components/fields/text/PrefixSelect';
import { TextInput } from '@/components/inputs';

export interface ParentInfo {
  prefix: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  address: string;
  address_components: GeocodedAddress | null;
}

interface ParentInfoStepProps {
  value: ParentInfo;
  onChange: Dispatch<SetStateAction<ParentInfo>>;
}

export function ParentInfoStep({ value, onChange }: ParentInfoStepProps) {
  return (
    <Stack>
      <Group>
        <PrefixSelect
          label="Prefix"
          placeholder=""
          value={value.prefix || null}
          flex={3}
          onChange={(prefix) => onChange({ ...value, prefix: prefix || '' })}
        />
        <TextInput
          label="First Name"
          placeholder="Enter first name"
          value={value.first_name}
          onChange={(e) => onChange({ ...value, first_name: e.target.value })}
          flex={5}
        />
      </Group>
      <TextInput
        label="Last Name"
        placeholder="Enter last name"
        value={value.last_name}
        onChange={(e) => onChange({ ...value, last_name: e.target.value })}
      />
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
        onChange={(address) => onChange((val) => ({ ...val, address }))}
        onSelect={(address) =>
          onChange((val) => ({ ...val, address_components: address }))
        }
      />
    </Stack>
  );
}
