'use client';

import { ScrollArea, TextInput } from '@mantine/core';
import { Edit } from '@/components/admin';
import { useForm } from '@/hooks/admin';

export default function EditRoute() {
  const { saveButtonProps, getInputProps } = useForm({
    initialValues: {
      name: '',
      code: '',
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
        </form>
      </Edit>
    </ScrollArea>
  );
}
