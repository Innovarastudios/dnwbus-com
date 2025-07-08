import React from 'react';
import { Box, Center, Group, Stack, Text } from '@mantine/core';
import { Select, TextInput } from '@/components/inputs';
import { MoneyView } from '@/components/MoneyView';
import { StudentGrade } from '@/lib/registration/interfaces';
import { formatGrade } from '@/lib/registration/utils';
import { ChildInfo, RouteOption, SchoolOption } from '../../StudentInfoStep';
import classes from './ChildInfoView.module.css';

interface ChildInfoViewProps {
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
}

export function ChildInfoView(props: ChildInfoViewProps) {
  // Group schools by type for the select dropdown
  const schoolData = React.useMemo(() => {
    if (!props.schools || props.schools.length === 0) return [];

    // Group schools by type
    const grouped = (props.schools || []).reduce(
      (acc, school) => {
        if (!acc[school.type]) {
          acc[school.type] = [];
        }
        acc[school.type].push({
          value: school.name,
          label: school.name,
        });
        return acc;
      },
      {} as Record<string, Array<{ value: string; label: string }>>,
    );

    // Convert to Mantine's grouped format
    return Object.entries(grouped).map(([group, items]) => ({
      group,
      items,
    }));
  }, [props.schools]);

  return (
    <Stack>
      <TextInput
        label="Student Name"
        placeholder="Enter student's full name"
        value={props.child.name || ''}
        onChange={(e) =>
          props.handleChildChange(props.idx, {
            name: e.target.value,
          })
        }
      />
      <Group grow>
        <TextInput
          label="Age"
          placeholder="Enter student's age"
          value={props.child.age || ''}
          onChange={(e) =>
            props.handleChildChange(props.idx, {
              age: e.target.value ? Number(e.target.value) : undefined,
            })
          }
        />
        <Select
          label="Grade"
          placeholder="Select grade"
          value={props.child.grade || ''}
          onChange={(grade) =>
            props.handleChildChange(props.idx, {
              grade: grade as StudentGrade,
            })
          }
          data={
            StudentGrade
              ? Object.values(StudentGrade).map((grade) => ({
                  label: formatGrade(grade),
                  value: grade,
                }))
              : []
          }
        />
      </Group>
      <Select
        label="School"
        placeholder="Select school"
        value={props.school?.name || ''}
        onChange={(schoolName) => {
          const school = props.schools.find((s) => s.name === schoolName);
          props.handleChildChange(props.idx, {
            school_id: school?.id,
            route_option_id: undefined, // Clear route selection when school changes
          });
        }}
        data={schoolData}
      />
      <Stack gap="xs">
        <Box>
          <Text size="sm" fw={500} mb={4}>
            Route Options
          </Text>
          <Text size="xs" c="dimmed">
            {props.school
              ? 'Select a route option for this student'
              : 'Select a school from the dropdown to see available route options'}
          </Text>
        </Box>
        {props.school ? (
          <Stack pt="xs" gap="xs">
            {(props.routeOptions || []).map((route) => (
              <Box
                key={route.id}
                onClick={() => {
                  props.handleChildChange(props.idx, {
                    route_option_id: route.id,
                  });
                }}
                className={`${classes.optionCard} ${props.child.route_option_id === route.id ? classes.selected : ''}`}
                style={{
                  backgroundColor: '#f3f0e7',
                  border:
                    props.child.route_option_id === route.id
                      ? '3px solid #edb12a'
                      : '2px solid transparent',
                  padding:
                    props.child.route_option_id === route.id
                      ? 'calc(1rem - 1px)'
                      : '1rem',
                  borderRadius: '8px',
                  minHeight: '3.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                  color: '#1b170e',
                  fontSize: '1rem',
                  fontWeight: 400,
                  lineHeight: 1.5,
                  userSelect: 'none',
                }}
                role="radio"
                aria-checked={props.child.route_option_id === route.id}
                data-checked={props.child.route_option_id === route.id}
              >
                <Center>
                  <Stack gap={4} align="center">
                    <Text size="sm" fw={500}>
                      {route.name}
                    </Text>
                    <Text size="xs" c="dimmed">
                      <MoneyView value={route.price} span />
                      {route.is_door_to_door_offered &&
                        ' • Door-to-Door Available'}
                    </Text>
                  </Stack>
                </Center>
              </Box>
            ))}
          </Stack>
        ) : (
          <Box
            p="xl"
            style={{
              backgroundColor: '#f8f9fa',
              borderRadius: '8px',
              border: '1px dashed #dee2e6',
              textAlign: 'center',
            }}
          >
            <Text size="sm" c="dimmed">
              No route options available yet
            </Text>
          </Box>
        )}
      </Stack>
    </Stack>
  );
}
