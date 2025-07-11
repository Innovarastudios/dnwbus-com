import { TbSchool, TbTrash } from 'react-icons/tb';
import { ActionIcon, Card, Group, Stack, Text } from '@mantine/core';
import { StudentGrade } from '@/lib/registration/interfaces';
import { formatGrade } from '@/lib/registration/utils';

export interface StudentInfoCardProps {
  name: string;
  age?: number;
  grade?: StudentGrade;
  schoolName?: string;
  onDelete?: () => void;
}

export const StudentInfoCard = (props: StudentInfoCardProps) => {
  return (
    <Card
      withBorder
      radius="0.75rem"
      p="sm"
      style={{
        backgroundColor: '#f3f0e7',
        borderColor: '#e5e2d9',
        color: '#1b170e',
      }}
    >
      <Group justify="space-between" align="start">
        <Stack gap={4}>
          <Text fw={600} size="lg">
            {props.name || 'New Student'}
          </Text>
          <Group gap={4}>
            <Text c="dimmed" fw={500}>
              {props.age ? `${props.age}y` : ''}
            </Text>
            <Text>{props.grade ? formatGrade(props.grade) : ''}</Text>
          </Group>
          <Group gap="xs">
            <TbSchool />
            <Text>{props.schoolName || ''}</Text>
          </Group>
        </Stack>
        <ActionIcon 
          variant="subtle" 
          color="red" 
          aria-label="Remove student"
          onClick={(e) => {
            e.stopPropagation();
            props.onDelete?.();
          }}
        >
          <TbTrash />
        </ActionIcon>
      </Group>
    </Card>
  );
};
