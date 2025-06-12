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
      is_door_to_door_offered: false,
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
                  label="Door-to-Door Fee Per Family (in cents)"
                  description="Additional fee charged per family for door-to-door service"
                  placeholder="0"
                  {...getInputProps('door_to_door_price_per_family_units')}
                />
                <NumberInput
                  id="door_to_door_price_per_student_units"
                  label="Door-to-Door Fee Per Student (in cents)"
                  description="Additional fee charged per student for door-to-door service"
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
