'use client';

import {
  Checkbox,
  NumberInput,
  ScrollArea,
  Stack,
  TextInput,
} from '@mantine/core';
import { Edit } from '@/components/admin';
import { useForm } from '@/hooks/admin';

export default function SchoolYearEdit() {
  const { saveButtonProps, getInputProps, refineCore } = useForm({
    initialValues: {
      id: 0,
      name: '',
      is_active: false,
      deposit_per_child_units: 10000,
    },
  });

  return (
    <ScrollArea>
      <Edit
        saveButtonProps={saveButtonProps}
        isLoading={refineCore?.query?.isLoading}
        title="Edit School Year"
      >
        <form>
          <Stack>
            <NumberInput
              id="id"
              label="Year"
              {...getInputProps('id')}
              disabled
            />
            <TextInput
              id="name"
              label="Name"
              placeholder="2025-2026"
              {...getInputProps('name')}
              required
            />
            <NumberInput
              id="deposit_per_child_units"
              label="Deposit Per Child (cents)"
              description="Registration deposit amount per child in cents (e.g. 10000 = $100.00)"
              min={0}
              {...getInputProps('deposit_per_child_units')}
              required
            />
            <Checkbox
              id="is_active"
              label="Active"
              description="Mark this as the active school year for new registrations"
              {...getInputProps('is_active', { type: 'checkbox' })}
            />
          </Stack>
        </form>
      </Edit>
    </ScrollArea>
  );
}
