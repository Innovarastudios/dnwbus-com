'use client';

import { ScrollArea } from '@mantine/core';
import { Create } from '@/components/admin';
import { StopLocationPicker } from '@/components/admin/fields/map';
import { useForm, v, valibotResolver } from '@/hooks/admin';

const stopSchema = v.object({
  address: v.string('Address is required'),
  lat: v.number('Latitude is required'),
  lon: v.number('Longitude is required'),
});

export default function StopList() {
  const { saveButtonProps, getInputProps, values, setFieldValue } = useForm({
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
            }}
            error={getInputProps('address').error}
          />
        </form>
      </Create>
    </ScrollArea>
  );
}
