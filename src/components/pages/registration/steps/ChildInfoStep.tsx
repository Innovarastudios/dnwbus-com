import React, { Dispatch, SetStateAction } from 'react';
import {
  Box,
  Button,
  Group,
  Select,
  Stack,
  TextInput,
  Title,
} from '@mantine/core';

export interface ChildInfo {
  name: string;
  grade: string;
  age: string;
  school_id: string;
  route_option_id: string;
}

interface ChildInfoStepProps {
  value: ChildInfo[];
  onChange: Dispatch<SetStateAction<ChildInfo[]>>;
}

export function ChildInfoStep({ value, onChange }: ChildInfoStepProps) {
  // // Fetch all schools for the dropdown
  // const { selectProps: schoolSelectProps, options: schoolOptions } =
  //   useSelect<ISchool>({
  //     resource: 'schools',
  //     optionValue: (school) => school.id,
  //     optionLabel: (school) => school.name,
  //   });

  // // Helper to get route options for a given school
  // const useRouteOptions = (schoolId: string | null) => {
  //   return useSelect<IRouteOption>({
  //     resource: 'school_route_options',
  //     filters: schoolId
  //       ? [{ field: 'school_id', operator: 'eq', value: schoolId }]
  //       : [],
  //     meta: { select: '*, route_options(name)' },
  //     optionValue: (item: any) => item.route_option_id,
  //     optionLabel: (item: any) => item.route_options?.name || '',
  //   });
  // };

  const handleChildChange = (idx: number, child: Partial<ChildInfo>) => {
    onChange((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, ...child } : c)),
    );
  };

  const handleAddChild = () => {
    onChange((prev) => [
      ...prev,
      { name: '', grade: '', age: '', school_id: '', route_option_id: '' },
    ]);
  };

  const handleRemoveChild = (idx: number) => {
    onChange((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <Stack>
      {value.map((child, idx) => {
        // const { selectProps: routeOptionSelectProps } = useRouteOptions(
        //   child.school_id || null,
        // );
        return (
          <Box
            key={idx}
            p="md"
            style={{ border: '1px solid #eee', borderRadius: 8 }}
          >
            <Group justify="space-between" mb="xs">
              <Title order={3}>Child {idx + 1}</Title>
              {value.length > 1 && (
                <Button
                  color="red"
                  size="xs"
                  onClick={() => handleRemoveChild(idx)}
                >
                  Remove
                </Button>
              )}
            </Group>
            <Group grow>
              <TextInput
                label="Name"
                placeholder="Enter child's name"
                value={child.name}
                onChange={(e) =>
                  handleChildChange(idx, { name: e.target.value })
                }
              />
              <TextInput
                label="Grade"
                placeholder="Enter grade"
                value={child.grade}
                onChange={(e) =>
                  handleChildChange(idx, { grade: e.target.value })
                }
              />
              <TextInput
                label="Age"
                placeholder="Enter age"
                value={child.age}
                onChange={(e) =>
                  handleChildChange(idx, { age: e.target.value })
                }
              />
            </Group>
            {/* <Group grow mt="xs">
              <Select
                label="School"
                placeholder="Select school"
                value={child.school_id}
                onChange={(school_id) =>
                  handleChildChange(idx, {
                    school_id: school_id || '',
                    route_option_id: '',
                  })
                }
                {...schoolSelectProps}
              />
              <Select
                label="Route Option"
                placeholder={
                  child.school_id
                    ? 'Select route option'
                    : 'Select school first'
                }
                value={child.route_option_id}
                onChange={(route_option_id) =>
                  handleChildChange(idx, {
                    route_option_id: route_option_id || '',
                  })
                }
                disabled={!child.school_id}
                {...routeOptionSelectProps}
              />
            </Group> */}
          </Box>
        );
      })}
      <Button
        onClick={handleAddChild}
        variant="outline"
        color="schoolBusYellow"
      >
        Add another child
      </Button>
    </Stack>
  );
}
