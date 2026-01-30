'use client';

import { Checkbox, ScrollArea, TextInput } from '@mantine/core';
import { Create } from '@/components/admin';
import { useForm } from '@/hooks/admin';

export default function RouteList() {
  const { saveButtonProps, getInputProps } = useForm({
    initialValues: {
      name: '',
      code: '',
      is_active: true,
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
      </Create>
    </ScrollArea>
  );
}
