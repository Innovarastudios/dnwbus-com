'use client';

import { ScrollArea, TextInput } from '@mantine/core';
import { Create } from '@/components/admin';
import { StopLocationPicker } from '@/components/admin/fields/map';
import { useForm, v, valibotResolver } from '@/hooks/admin';

const stopSchema = v.object({
  name: v.optional(v.string()),
  address: v.string('Address is required'),
  lat: v.number('Latitude is required'),
  lon: v.number('Longitude is required'),
});

export default function StopList() {
  const { saveButtonProps, getInputProps, values, setFieldValue } = useForm({
    initialValues: {
      name: '',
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
            id="name"
            label="Stop Name"
            placeholder="e.g., Main Street Pickup"
            {...getInputProps('name')}
          />

          <StopLocationPicker
            value={{
              address: values.address,
              lat: values.lat,
              lon: values.lon,
            }}
            onChange={(newValue) => {
              setFieldValue('address', newValue.address);
              setFieldValue('lat', newValue.lat);
              setFieldValue('lon', newValue.lon);

              // Auto-populate name with address if name is empty
              if (!values.name || values.name.trim() === '') {
                setFieldValue('name', newValue.address);
              }
            }}
            error={getInputProps('address').error}
          />
        </form>
      </Create>
    </ScrollArea>
  );
}
