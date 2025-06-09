'use client';

import { ScrollArea, Select, TextInput } from '@mantine/core';
import { Edit } from '@/components/admin';
import { useForm } from '@/hooks/admin';
import { SchoolType } from '@/types/admin';

export default function EditSchool() {
  const { saveButtonProps, getInputProps } = useForm({
    initialValues: {
      name: '',
      code: '',
      type: SchoolType.Elementary,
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
        </form>
      </Edit>
    </ScrollArea>
  );
}
