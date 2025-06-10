'use client';

import { MultiSelect, ScrollArea, Select, TextInput } from '@mantine/core';
import { Edit } from '@/components/admin';
import { useForm } from '@/hooks/admin';
import { IUser } from '@/types/admin';

const roleOptions = [
  { value: 'admin', label: 'Admin' },
  // Add more roles as needed
];

export default function EditUser() {
  const { saveButtonProps, getInputProps } = useForm<IUser>({
    initialValues: {
      first_name: '',
      last_name: '',
      prefix: '',
      phone_number: '',
      roles: [],
    },
  });

  return (
    <ScrollArea>
      <Edit saveButtonProps={saveButtonProps}>
        <form>
          <TextInput
            mt={8}
            id="first_name"
            label="First Name"
            placeholder="First Name"
            {...getInputProps('first_name')}
          />
          <TextInput
            mt={8}
            id="last_name"
            label="Last Name"
            placeholder="Last Name"
            {...getInputProps('last_name')}
          />
          <TextInput
            mt={8}
            id="prefix"
            label="Prefix"
            placeholder="Prefix"
            {...getInputProps('prefix')}
          />
          <TextInput
            mt={8}
            id="phone_number"
            label="Phone Number"
            placeholder="Phone Number"
            {...getInputProps('phone_number')}
          />
          <MultiSelect
            mt={8}
            id="roles"
            label="Roles"
            placeholder="Select roles"
            data={roleOptions}
            {...getInputProps('roles')}
          />
        </form>
      </Edit>
    </ScrollArea>
  );
}
