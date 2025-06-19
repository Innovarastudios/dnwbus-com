import { Dispatch, SetStateAction } from 'react';
import {
  Button,
  Container,
  Grid,
  Group,
  Stack,
  Stepper,
  Title,
} from '@mantine/core';
import { ParentInfo, ParentInfoStep } from '../steps/ParentInfoStep';

interface ParentInfoPageProps {
  value: ParentInfo;
  onChange: Dispatch<SetStateAction<ParentInfo>>;
  onNext: () => void;
  isLoading?: boolean;
}

export function ParentInfoPage({
  value,
  onChange,
  onNext,
  isLoading = false,
}: ParentInfoPageProps) {
  return (
    <Container size="md">
      <Grid gutter="xl">
        <Grid.Col span={{ base: 12 }}>
          <Stack>
            <Title order={1}>Registration</Title>
            <Stepper
              active={0}
              allowNextStepsSelect={false}
              onStepClick={() => {}}
            >
              <Stepper.Step label="Parent Information">
                <ParentInfoStep value={value} onChange={onChange} />
              </Stepper.Step>
              <Stepper.Step label="Student Information" />
              <Stepper.Step label="Review" />
            </Stepper>
            <Group mt="md">
              <Button variant="default" disabled>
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
