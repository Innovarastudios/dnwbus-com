'use client';

import { ScrollArea, Select, Textarea, TextInput } from '@mantine/core';
import { Create } from '@/components/admin';
import { useForm } from '@/hooks/admin';
import { SchoolType } from '@/types/admin';

export default function SchoolList() {
  const { saveButtonProps, getInputProps } = useForm({
    initialValues: {
      name: '',
      code: '',
      type: SchoolType.Elementary,
      disclaimer: '',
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
          <Select
            mt={8}
            id="type"
            label="Type"
            placeholder="Select type"
            data={[
              { value: SchoolType.Elementary, label: 'Elementary' },
              { value: SchoolType.HighSchool, label: 'High School' },
              { value: SchoolType.Minyan, label: 'Minyan' },
            ]}
            {...getInputProps('type')}
          />
          <Textarea
            mt={8}
            id="disclaimer"
            label="Disclaimer"
            placeholder="Disclaimer"
            {...getInputProps('disclaimer')}
          />
        </form>
      </Create>
    </ScrollArea>
  );
}
