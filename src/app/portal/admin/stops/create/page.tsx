'use client';

import { NumberInput, ScrollArea, TextInput } from '@mantine/core';
import { Create } from '@/components/admin';
import { useForm, v, valibotResolver } from '@/hooks/admin';

const stopSchema = v.object({
  address: v.string('Address is required'),
  lat: v.number('Latitude is required'),
  lon: v.number('Longitude is required'),
});

export default function StopList() {
  const { saveButtonProps, getInputProps } = useForm({
    initialValues: {
      address: '',
      lat: 0,
      lon: 0,
    },
    validate: valibotResolver(stopSchema),
  });

  return (
    <ScrollArea>
      <Create saveButtonProps={saveButtonProps}>
        <form>
          <TextInput
            mt={8}
            id="address"
            label="Address"
            placeholder="123 Sesame St."
            {...getInputProps('address')}
            required
          />
          <NumberInput
            mt={8}
            id="lat"
            label="Latitude"
            {...getInputProps('lat')}
            required
          />
          <NumberInput
            mt={8}
            id="lon"
            label="Longitude"
            {...getInputProps('lon')}
            required
          />
        </form>
      </Create>
    </ScrollArea>
  );
}
