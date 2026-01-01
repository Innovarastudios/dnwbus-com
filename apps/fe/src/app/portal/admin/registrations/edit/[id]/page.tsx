'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { HttpError } from '@refinedev/core';
import { useList } from '@refinedev/core';
import { FaPlus, FaTrash } from 'react-icons/fa';
import {
  ActionIcon,
  Button,
  Checkbox,
  Group,
  NumberInput,
  ScrollArea,
  Select,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { Edit } from '@/components/admin';
import { useForm } from '@/hooks/admin';
import {
  IRegistrationAdminView,
  ISchoolYear,
  IStudentAdminView,
} from '@/types/registration';

interface RouteOptionData {
  id: string | number;
  name: string;
  price_units: number;
  door_to_door_price_per_family_units?: number;
  door_to_door_price_per_student_units?: number;
}

interface SchoolData {
  id: string | number;
  name: string;
}

const STUDENT_GRADES = [
  { value: 'Kindergarten', label: 'Kindergarten' },
  { value: '1', label: 'Grade 1' },
  { value: '2', label: 'Grade 2' },
  { value: '3', label: 'Grade 3' },
  { value: '4', label: 'Grade 4' },
  { value: '5', label: 'Grade 5' },
  { value: '6', label: 'Grade 6' },
  { value: '7', label: 'Grade 7' },
  { value: '8', label: 'Grade 8' },
  { value: '9', label: 'Grade 9' },
  { value: '10', label: 'Grade 10' },
  { value: '11', label: 'Grade 11' },
  { value: '12', label: 'Grade 12' },
  { value: 'Yeshiva', label: 'Yeshiva' },
];

export default function EditRegistration() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const { data: routeOptionsData } = useList<RouteOptionData>({
    resource: 'route_options',
    pagination: { mode: 'off' },
  });

  const { data: schoolsData } = useList<SchoolData>({
    resource: 'schools',
    pagination: { mode: 'off' },
  });

  const { data: schoolYearsData } = useList<ISchoolYear>({
    resource: 'school_years',
    pagination: { mode: 'off' },
  });

  const { saveButtonProps, getInputProps, setFieldValue, values, refineCore } =
    useForm<IRegistrationAdminView, HttpError, IRegistrationAdminView>({
      refineCoreProps: {
        resource: 'registrations_admin_view',
        action: 'edit',
      },
      initialValues: {
        id: 0,
        user_id: '',
        school_year: new Date().getFullYear(),
        school_year_name: '',
        created_at: '',
        updated_at: '',
        submitted_at: null,
        terms_accepted_at: null,
        payment_policy_accepted_at: null,
        parent_first_name: '',
        parent_last_name: '',
        parent_email: '',
        parent_phone: '',
        parent_full_name: '',
        student_count: 0,
        total_cost_units: 0,
        status: 'In Progress',
        students: [],
      },
    });

  const routeOptions = routeOptionsData?.data || [];
  const schools = schoolsData?.data || [];
  const schoolYears = schoolYearsData?.data || [];

  // Fallback: parse first/last name from full name if they're empty
  useEffect(() => {
    const data = refineCore.query?.data?.data;
    if (
      data &&
      data.parent_full_name &&
      !data.parent_first_name &&
      !data.parent_last_name
    ) {
      const nameParts = data.parent_full_name.trim().split(' ');
      if (nameParts.length >= 2) {
        const firstName = nameParts[0];
        const lastName = nameParts.slice(1).join(' ');
        setFieldValue('parent_first_name', firstName);
        setFieldValue('parent_last_name', lastName);
      } else if (nameParts.length === 1) {
        setFieldValue('parent_first_name', nameParts[0]);
      }
    }
  }, [refineCore.query?.data?.data, setFieldValue]);

  const handleStudentFieldChange = (
    studentIndex: number,
    field: keyof IStudentAdminView,
    value: string | number | boolean | null,
  ) => {
    const updatedStudents = [...(values.students || [])];
    updatedStudents[studentIndex] = {
      ...updatedStudents[studentIndex],
      [field]: value,
    };
    setFieldValue('students', updatedStudents);
  };

  const handleAddStudent = () => {
    const newStudent: IStudentAdminView = {
      id: -Date.now(), // Negative ID to indicate new student
      name: '',
      age: 5,
      grade: 'Kindergarten',
      school_name: schools[0]?.name || '',
      route_option_name: routeOptions[0]?.name || '',
      door_to_door_requested: false,
      door_to_door_pickup_address: '',
    };
    setFieldValue('students', [...(values.students || []), newStudent]);
  };

  const handleRemoveStudent = (studentIndex: number) => {
    const updatedStudents = [...(values.students || [])];
    updatedStudents.splice(studentIndex, 1);
    setFieldValue('students', updatedStudents);
  };

  const handleSave = async (e: React.PointerEvent<HTMLButtonElement>) => {
    setIsLoading(true);
    try {
      // We'll need to update multiple tables:
      // 1. profiles table for parent info
      // 2. registration_forms table for submission status
      // 3. students table for each student's data

      // For now, we'll use the custom save logic
      await saveButtonProps.onClick?.(e);

      notifications.show({
        title: 'Success',
        message: 'Registration updated successfully',
        color: 'green',
      });

      router.push(`/portal/admin/registrations/show/${values.id}`);
    } catch {
      notifications.show({
        title: 'Error',
        message: 'Failed to update registration',
        color: 'red',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (refineCore.formLoading) {
    return <Text>Loading...</Text>;
  }

  return (
    <ScrollArea>
      <Edit
        saveButtonProps={{
          ...saveButtonProps,
          onClick: handleSave,
          loading: isLoading,
        }}
        resource="registrations"
      >
        <form>
          <Stack gap="lg">
            <Title order={3}>Parent Information</Title>
            <Group grow>
              <TextInput
                label="First Name"
                placeholder="First Name"
                {...getInputProps('parent_first_name')}
                required
              />
              <TextInput
                label="Last Name"
                placeholder="Last Name"
                {...getInputProps('parent_last_name')}
                required
              />
            </Group>
            <TextInput
              label="Phone Number"
              placeholder="Phone Number"
              {...getInputProps('parent_phone')}
              required
            />
            <Select
              label="School Year"
              placeholder="Select school year"
              value={String(values.school_year)}
              onChange={(value) => {
                if (value) {
                  const year = parseInt(value);
                  const yearData = schoolYears.find((sy) => sy.id === year);
                  setFieldValue('school_year', year);
                  setFieldValue('school_year_name', yearData?.name || '');
                }
              }}
              data={schoolYears.map((sy) => ({
                value: String(sy.id),
                label: sy.name,
              }))}
              required
            />

            <Title order={3} mt="md">
              Registration Status
            </Title>
            <Stack>
              <Checkbox
                label="Submitted"
                checked={values.submitted_at !== null}
                onChange={(event) =>
                  setFieldValue(
                    'submitted_at',
                    event.currentTarget.checked
                      ? new Date().toISOString()
                      : null,
                  )
                }
              />
              <Checkbox
                label="Terms Accepted"
                checked={values.terms_accepted_at !== null}
                onChange={(event) =>
                  setFieldValue(
                    'terms_accepted_at',
                    event.currentTarget.checked
                      ? new Date().toISOString()
                      : null,
                  )
                }
              />
              <Checkbox
                label="Payment Policy Accepted"
                checked={values.payment_policy_accepted_at !== null}
                onChange={(event) =>
                  setFieldValue(
                    'payment_policy_accepted_at',
                    event.currentTarget.checked
                      ? new Date().toISOString()
                      : null,
                  )
                }
              />
            </Stack>

            <Title order={3} mt="md">
              Students
            </Title>
            {(values.students || []).map((student, index) => (
              <Stack
                key={student.id}
                p="md"
                style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}
              >
                <Group justify="space-between">
                  <Title order={5}>Student {index + 1}</Title>
                  <ActionIcon
                    color="red"
                    variant="subtle"
                    onClick={() => handleRemoveStudent(index)}
                    title="Remove student"
                  >
                    <FaTrash size={14} />
                  </ActionIcon>
                </Group>
                <TextInput
                  label="Name"
                  value={student.name}
                  onChange={(event) =>
                    handleStudentFieldChange(
                      index,
                      'name',
                      event.currentTarget.value,
                    )
                  }
                  required
                />
                <Group grow>
                  <NumberInput
                    label="Age"
                    value={student.age}
                    onChange={(value) =>
                      handleStudentFieldChange(index, 'age', value)
                    }
                    min={3}
                    max={25}
                    required
                  />
                  <Select
                    label="Grade"
                    value={student.grade}
                    onChange={(value) =>
                      handleStudentFieldChange(index, 'grade', value)
                    }
                    data={STUDENT_GRADES}
                    required
                  />
                </Group>
                <Group grow>
                  <Select
                    label="School"
                    value={String(
                      schools.find((s) => s.name === student.school_name)?.id ||
                        '',
                    )}
                    onChange={(value) => {
                      const school = schools.find(
                        (s) => String(s.id) === value,
                      );
                      if (school) {
                        handleStudentFieldChange(
                          index,
                          'school_name',
                          school.name,
                        );
                      }
                    }}
                    data={schools.map((s) => ({
                      value: String(s.id),
                      label: s.name,
                    }))}
                    required
                  />
                  <Select
                    label="Route Option"
                    value={String(
                      routeOptions.find(
                        (r) => r.name === student.route_option_name,
                      )?.id || '',
                    )}
                    onChange={(value) => {
                      const route = routeOptions.find(
                        (r) => String(r.id) === value,
                      );
                      if (route) {
                        handleStudentFieldChange(
                          index,
                          'route_option_name',
                          route.name,
                        );
                      }
                    }}
                    data={routeOptions.map((r) => ({
                      value: String(r.id),
                      label: r.name,
                    }))}
                    required
                  />
                </Group>
                <Checkbox
                  label="Door-to-Door Service Requested"
                  checked={student.door_to_door_requested}
                  onChange={(event) =>
                    handleStudentFieldChange(
                      index,
                      'door_to_door_requested',
                      event.currentTarget.checked,
                    )
                  }
                />
                {student.door_to_door_requested && (
                  <TextInput
                    label="Door-to-Door Pickup Address"
                    value={student.door_to_door_pickup_address || ''}
                    onChange={(event) =>
                      handleStudentFieldChange(
                        index,
                        'door_to_door_pickup_address',
                        event.currentTarget.value,
                      )
                    }
                  />
                )}
              </Stack>
            ))}

            <Button
              variant="light"
              leftSection={<FaPlus size={14} />}
              onClick={handleAddStudent}
            >
              Add Student
            </Button>

            <Group mt="md">
              <Button
                variant="outline"
                onClick={() =>
                  router.push(`/portal/admin/registrations/show/${values.id}`)
                }
              >
                Cancel
              </Button>
            </Group>
          </Stack>
        </form>
      </Edit>
    </ScrollArea>
  );
}
