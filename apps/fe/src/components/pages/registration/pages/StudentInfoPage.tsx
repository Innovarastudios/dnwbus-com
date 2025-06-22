import { Dispatch, SetStateAction } from 'react';
import { Button, Container, Grid, Group, Stack, Stepper,  } from '@mantine/core';
import { DnwTitle } from '@/components/DnwTitle';
import {
  ChildInfo,
  RouteOption,
  SchoolOption,
  StudentInfoStep,
} from '../steps/StudentInfoStep';

interface StudentInfoPageProps {
  value: ChildInfo[];
  onChange: Dispatch<SetStateAction<ChildInfo[]>>;
  schools: SchoolOption[];
  routeOptionsBySchool: Record<number, RouteOption[]>;
  onNext: () => void;
  onBack: () => void;
  isLoading?: boolean;
}

export function StudentInfoPage({
  value,
  onChange,
  schools,
  routeOptionsBySchool,
  onNext,
  onBack,
  isLoading = false,
}: StudentInfoPageProps) {
  return (
    <Container size="md">
      <Grid gutter="xl">
        <Grid.Col span={{ base: 12 }}>
          <Stack>
            <DnwTitle order={1}>Registration</DnwTitle>
            <Stepper
              active={1}
              allowNextStepsSelect={false}
              onStepClick={() => {}}
            >
              <Stepper.Step label="Parent Information" />
              <Stepper.Step label="Student Information">
                <StudentInfoStep
                  value={value}
                  onChange={onChange}
                  schools={schools}
                  routeOptionsBySchool={routeOptionsBySchool}
                />
              </Stepper.Step>
              <Stepper.Step label="Review" />
            </Stepper>
            <Group mt="md">
              <Button variant="default" onClick={onBack}>
                Back
              </Button>
              <Button onClick={onNext} loading={isLoading}>
                Save and continue
              </Button>
            </Group>
          </Stack>
        </Grid.Col>
      </Grid>
    </Container>
  );
}
