import { Box, Group, Button, NumberInput, Badge, Text, Checkbox, Alert, Stack, Radio, Center } from '@mantine/core';
import { TbInfoCircle } from 'react-icons/tb';
import { StudentGrade } from '@/types/registration';
import { ChildInfo, SchoolOption, RouteOption } from './StudentInfoStepNew';
import { groupBy } from 'lodash-es';
import { useState } from 'react';
import { Select, TextInput } from '@/components/inputs';

import { DnwTitle } from '@/components/DnwTitle';
const FILTERS = ['Elementary', 'High School', 'Minyan'];

export function ChildInfoNew(props: {
  length: number;
  school: SchoolOption | undefined;
  routeOption: RouteOption | undefined;
  routeOptions: RouteOption[];
  handleChildChange: (idx: number, child: Partial<ChildInfo>) => void;
  handleRemoveChild: (idx: number) => void;
  schools: SchoolOption[];
  routeOptionsBySchool: Record<number, RouteOption[]>;
  child: ChildInfo;
  idx: number;
}) {

  const [filter, setFilter] = useState<string | null>(null);
  const schoolsByType = groupBy(props.schools, 'type');

  const data =
    filter === null
      ? [
        {
          group: 'Elementary',
          items: schoolsByType['Elementary']?.map(s => s.name) ?? [],
        },
        {
          group: 'High School',
          items: schoolsByType['High School']?.map(s => s.name) ?? [],
        },
        {
          group: 'Minyan',
          items: schoolsByType['Minyan']?.map(s => s.name) ?? [],
        },
      ]
      : (schoolsByType[filter]?.map(s => s.name) ?? []);

  return <Stack>
    <TextInput label="Student Name" placeholder="Enter student's full name" value={props.child.name} onChange={(e) =>
      props.handleChildChange(props.idx, {
        name: e.target.value,
      })
    } />
    <Group grow>
      <TextInput label="Age" placeholder="Enter student's age" value={props.child.age} onChange={(e) =>
        props.handleChildChange(props.idx, {
          age: Number(e.target.value),
        })
      } />
      <Select label="Grade" placeholder="Select grade" value={props.child.grade} onChange={(grade) =>
        props.handleChildChange(props.idx, {
          grade: grade as StudentGrade,
        })
      } />
    </Group>
    <Select label="School" placeholder="Select school" value={props.school ? props.schools.find(s => s.id === props.school!.id)?.name : ''} onChange={(formattedSchool) => {
      const school = props.schools.find(
        (s) => s.name === formattedSchool,
      );
      const initialRouteOptionId = school
        ? props.routeOptionsBySchool[school.id][0].id
        : undefined;
      props.handleChildChange(props.idx, {
        school_id: school?.id,
        route_option_id: initialRouteOptionId,
      });
    }} />
    <Radio.Group
      value={filter}
      onChange={setFilter}
      label="School Type"
      description="Selecting a school type will filter the available schools."
    >
      <Stack pt="md" gap="xs">
        {FILTERS.map(filter => (
          <Radio.Card
            key={filter}
            value={filter}
            radius="xl"
            style={{
              backgroundColor: filter === filter ? '#f3f0e7' : '#f3f0e7',
              border: '1px solid #e5e2d9',
              padding: '1rem',
              borderRadius: '0.75rem',
              height: '3.5rem',
              display: 'flex',
              alignItems: 'center',
              transition: 'all 0.2s ease',
              cursor: 'pointer',
              color: '#1b170e',
              fontSize: '1rem',
              fontWeight: 400,
              lineHeight: 1.5,
            }}
            styles={{
              card: {
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                width: '100%',
                '&:hover': {
                  border: '1px solid #dad6cc',
                  backgroundColor: '#f3f0e7'
                },
                '&[data-checked]': {
                  border: '1px solid #d4d0c4',
                  boxShadow: '0 0 0 2px rgba(237, 177, 43, 0.1)',
                  backgroundColor: '#f3f0e7'
                }
              }
            }}
          >
            <Center>{filter}</Center>
          </Radio.Card>
        ))}
      </Stack>
    </Radio.Group>
  </Stack>;

  return (
    <Box
      p="md"
      style={{
        border: '1px solid #eee',
        borderRadius: 8,
      }}
    >
      <Group justify="space-between" mb="xs">
        <DnwTitle order={3}>Child {props.idx + 1}</DnwTitle>
        {props.length > 1 && (
          <Button
            color="red"
            size="xs"
            onClick={() => props.handleRemoveChild(props.idx)}
          >
            Remove
          </Button>
        )}
      </Group>
      <Group grow>
        <TextInput
          label="Name"
          placeholder="Enter child's name"
          value={props.child.name}
          onChange={(e) =>
            props.handleChildChange(props.idx, {
              name: e.target.value,
            })
          }
        />
        <Select
          label="Grade"
          placeholder="Select grade"
          value={props.child.grade}
          onChange={(grade) =>
            props.handleChildChange(props.idx, {
              grade: grade as StudentGrade,
            })
          }
          data={[
            {
              value: 'Kindergarten',
              label: 'Kindergarten',
            },
            ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => ({
              value: String(i),
              label: `Grade ${i}`,
            })),
            {
              value: 'Yeshiva',
              label: 'Yeshiva',
            },
          ]}
        />
        <NumberInput
          label="Age"
          placeholder="Enter age"
          value={props.child.age}
          onChange={(val) =>
            props.handleChildChange(props.idx, {
              age: Number(val),
            })
          }
        />
      </Group>
      <Group grow mt="xs">
        <Select
          label="School"
          placeholder="Select school"
          value={props.school ? props.schools.find(s => s.id === props.school!.id)?.name : ''}
          onChange={(formattedSchool) => {
            const school = props.schools.find(
              (s) => s.name === formattedSchool,
            );
            const initialRouteOptionId = school
              ? props.routeOptionsBySchool[school.id][0].id
              : undefined;
            props.handleChildChange(props.idx, {
              school_id: school?.id,
              route_option_id: initialRouteOptionId,
            });
          }}
          data={data}
        />
        <Select
          label="Route Option"
          placeholder={
            props.child.school_id
              ? 'Select route option'
              : 'Select school first'
          }
          value={
            props.routeOption ? props.routeOptions.find(r => r.id === props.routeOption!.id)?.name : ''
          }
          onChange={(formattedRouteOption) => {
            const routeOption = props.routeOptions?.find(
              (r) => r.name === formattedRouteOption,
            );
            props.handleChildChange(props.idx, {
              route_option_id: routeOption?.id,
            });
          }}
          disabled={!props.routeOptions}
          data={props.routeOptions?.map(r => r.name)}
        />
      </Group>
      {props.school?.disclaimer && (
        <Alert
          variant="light"
          color="blue"
          title="Disclaimer"
          mt="sm"
          icon={<TbInfoCircle />}
        >
          {props.school.disclaimer}
        </Alert>
      )}

      {/* Door-to-Door Service Options */}
      {props.routeOption?.is_door_to_door_offered && (
        <Box
          mt="md"
          p="sm"
          style={{
            backgroundColor: '#f8f9fa',
            borderRadius: 4,
          }}
        >
          <Stack>
            <Group>
              <Badge color="green" variant="light">
                Door-to-Door Available
              </Badge>
              <Text size="sm" c="dimmed">
                Additional service for convenient pickup and drop-off
              </Text>
            </Group>

            {(props.routeOption.door_to_door_price_per_family_units ||
              props.routeOption.door_to_door_price_per_student_units) && (
                <Text size="sm" fw={500}>
                  Additional Fees:
                  {props.routeOption.door_to_door_price_per_family_units && (
                    <>
                      {' '}
                      +$
                      {(
                        props.routeOption.door_to_door_price_per_family_units /
                        100
                      ).toFixed(2)}
                      /family
                    </>
                  )}
                  {props.routeOption.door_to_door_price_per_family_units &&
                    props.routeOption.door_to_door_price_per_student_units &&
                    ', '}
                  {props.routeOption.door_to_door_price_per_student_units && (
                    <>
                      {' '}
                      +$
                      {(
                        props.routeOption.door_to_door_price_per_student_units /
                        100
                      ).toFixed(2)}
                      /student
                    </>
                  )}
                </Text>
              )}

            <Checkbox
              label="Request Door-to-Door Service"
              checked={props.child.door_to_door_selected || false}
              onChange={(event) =>
                props.handleChildChange(props.idx, {
                  door_to_door_selected: event.currentTarget.checked,
                })
              }
            />
          </Stack>
        </Box>
      )}
    </Box>
  );
}