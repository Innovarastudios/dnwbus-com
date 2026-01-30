'use client';

import { Checkbox, ScrollArea, TextInput } from '@mantine/core';
import { Edit } from '@/components/admin';
import { useForm } from '@/hooks/admin';

export default function EditRoute() {
  const { saveButtonProps, getInputProps } = useForm({
    initialValues: {
      name: '',
      code: '',
      is_active: true,
    },
  });

  return (
    <ScrollArea>
      <Edit saveButtonProps={saveButtonProps}>
        <form>
          <TextInput
            mt={8}
            id="name"
            label="Name"
            placeholder="Name"
            {...getInputProps('name')}
          />
          <TextInput
            mt={8}
            id="code"
            label="Code"
            placeholder="ABC"
            {...getInputProps('code')}
          />
          <Checkbox
            mt={8}
            id="is_active"
            label="Active"
            description="Mark this route as active"
            {...getInputProps('is_active', { type: 'checkbox' })}
          />
        </form>
      </Edit>
    </ScrollArea>
  );
}
