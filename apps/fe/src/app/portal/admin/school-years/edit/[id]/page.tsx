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
