'use client';

import { NumberInput, ScrollArea, TextInput } from '@mantine/core';
import { Create } from '@/components/admin';
import { useForm } from '@/hooks/admin';

export default function RouteOptionList() {
  const { saveButtonProps, getInputProps } = useForm({
    initialValues: {
      name: '',
      price_units: 0,
    },
  });

  return (
    <ScrollArea>
      <Create saveButtonProps={saveButtonProps}>
        <form>
          <TextInput
            mt={8}
            id="name"
            label="Name"
            placeholder="Name"
            {...getInputProps('name')}
          />
          <NumberInput
            mt={8}
            id="price_units"
            label="Price (in cents)"
            {...getInputProps('price_units')}
          />
        </form>
      </Create>
    </ScrollArea>
  );
}
