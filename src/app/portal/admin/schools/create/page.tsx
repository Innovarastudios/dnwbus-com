'use client';

import { ScrollArea, TextInput } from '@mantine/core';
import { Create } from '@/components/admin';
import { useForm } from '@/hooks/admin';

export default function SchoolList() {
  const { saveButtonProps, getInputProps } = useForm({
    initialValues: {
      name: '',
      code: '',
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
        </form>
      </Create>
    </ScrollArea>
  );
}
