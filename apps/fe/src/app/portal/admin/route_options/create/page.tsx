'use client';

import {
  Checkbox,
  NumberInput,
  ScrollArea,
  Stack,
  TextInput,
} from '@mantine/core';
import { Create } from '@/components/admin';
import { useForm } from '@/hooks/admin';

export default function RouteOptionCreate() {
  const { saveButtonProps, getInputProps, values } = useForm({
    initialValues: {
      name: '',
      price_units: 0,
      is_door_to_door_offered: true,
      door_to_door_price_per_family_units: null,
      door_to_door_price_per_student_units: null,
    },
  });

  return (
    <ScrollArea>
      <Create saveButtonProps={saveButtonProps}>
        <form>
          <Stack>
            <TextInput
              id="name"
              label="Name"
              placeholder="Route option name"
              {...getInputProps('name')}
            />
            <NumberInput
              id="price_units"
              label="Base Price (in cents)"
              placeholder="0"
              {...getInputProps('price_units')}
            />
            <Checkbox
              id="is_door_to_door_offered"
              label="Offer Door-to-Door Service"
              {...getInputProps('is_door_to_door_offered')}
            />
            {values.is_door_to_door_offered && (
              <>
                <NumberInput
                  id="door_to_door_price_per_family_units"
                  label="Door-to-Door Base Price - First Child (in cents)"
                  description="Base door-to-door fee for the first child in a family"
                  placeholder="0"
                  {...getInputProps('door_to_door_price_per_family_units')}
                />
                <NumberInput
                  id="door_to_door_price_per_student_units"
                  label="Door-to-Door Price - Additional Children (in cents)"
                  description="Fee for each additional child in the same family"
                  placeholder="0"
                  {...getInputProps('door_to_door_price_per_student_units')}
                />
              </>
            )}
          </Stack>
        </form>
      </Create>
    </ScrollArea>
  );
}
