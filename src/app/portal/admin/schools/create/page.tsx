'use client';

import { useGetIdentity } from '@refinedev/core';
import { Create, useForm } from '@refinedev/mantine';
import { ScrollArea, TextInput } from '@mantine/core';

export default function SchoolList() {
  const { saveButtonProps, getInputProps } = useForm({
    initialValues: {
      name: '',
      code: '',
    },
  });

  const { data } = useGetIdentity();
  console.log('data: ', data);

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
