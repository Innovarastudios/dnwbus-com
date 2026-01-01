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

export default function SchoolYearCreate() {
  const currentYear = new Date().getFullYear();

  const { saveButtonProps, getInputProps, values, setFieldValue } = useForm({
    initialValues: {
      id: currentYear + 1,
      name: `${currentYear + 1}-${currentYear + 2}`,
      is_active: false,
    },
  });

  const handleYearChange = (value: number | string) => {
    const year = typeof value === 'string' ? parseInt(value) : value;
    if (!isNaN(year)) {
      setFieldValue('id', year);
      setFieldValue('name', `${year}-${year + 1}`);
    }
  };

  return (
    <ScrollArea>
      <Create saveButtonProps={saveButtonProps} title="Create School Year">
        <form>
          <Stack>
            <NumberInput
              id="id"
              label="Year"
              placeholder="2025"
              value={values.id}
              onChange={handleYearChange}
              min={2020}
              max={2100}
              required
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
      </Create>
    </ScrollArea>
  );
}
