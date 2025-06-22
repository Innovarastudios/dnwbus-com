import { Group, Stack, Center, Box, Text } from '@mantine/core';
import { StudentGrade } from '@/lib/registration/interfaces';
import { ChildInfo, SchoolOption, RouteOption } from '../../StudentInfoStep';
import { groupBy } from 'lodash-es';
import { useState } from 'react';
import { Select, TextInput } from '@/components/inputs';
import classes from './ChildInfoView.module.css';
import { formatGrade } from '@/lib/registration/utils';

const FILTERS = ['Elementary', 'High School', 'Minyan'];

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
      } data={Object.values(StudentGrade).map(grade => ({
        label: formatGrade(grade),
        value: grade,
      }))} />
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
    }} data={data} />
    <Stack gap="xs">
      <Box>
        <Text size="sm" fw={500} mb={4}>School Type</Text>
        <Text size="xs" c="dimmed">Selecting a school type will filter the available schools. Click again to show all schools.</Text>
      </Box>
      <Stack pt="xs" gap="xs">
        {FILTERS.map(filterOption => (
          <Box
            key={filterOption}
            onClick={() => {
              // If clicking the already selected filter, deselect it
              if (filter === filterOption) {
                setFilter(null);
              } else {
                setFilter(filterOption);
              }
            }}
            className={`${classes.radioCard} ${filter === filterOption ? classes.selected : ''}`}
            style={{
              backgroundColor: '#f3f0e7',
              border: filter === filterOption ? '3px solid #edb12a' : '2px solid transparent',
              padding: filter === filterOption ? 'calc(1rem - 1px)' : '1rem',
              borderRadius: '8px',
              height: '3.5rem',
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
            aria-checked={filter === filterOption}
            data-checked={filter === filterOption}
          >
            <Center>{filterOption}</Center>
          </Box>
        ))}
      </Stack>
    </Stack>
  </Stack>;
}