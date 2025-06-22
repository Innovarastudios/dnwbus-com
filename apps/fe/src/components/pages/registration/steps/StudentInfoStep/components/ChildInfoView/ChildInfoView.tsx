import { Group, Stack, Radio, Center } from '@mantine/core';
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
            classNames={{
              card: classes.radioCard,
            }}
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
              }
            }}
          >
            <Center>{filter}</Center>
          </Radio.Card>
        ))}
      </Stack>
    </Radio.Group>
  </Stack>;
}