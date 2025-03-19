import classes from './ParentRegistration.module.scss';
import { Form } from 'react-final-form';
import { Button, Group, Paper, Stack, Title } from '@mantine/core';

interface ChildInfo {
  id: string;
  name: string;
  dateOfBirth: string;
  school: string;
  routeOption: string;
}

export interface FormData {
  // Parent Information
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;

  // Children Information
  children: ChildInfo[];
}

export enum RegistrationPhase {
  PARENT_INFO = 'PARENT_INFO',
  CHILDREN_INFO = 'CHILDREN_INFO',
  CONFIRMATION = 'CONFIRMATION',
}

export interface ParentRegistrationFormProps {
  // Navigation
  onBack?: () => void;
  buttonText: string;

  // Form handling
  onFormSubmit: (data: FormData) => Promise<void>;
  initialValues: Partial<FormData>;

  // Content
  children: React.ReactNode;
}

export const ParentRegistrationForm = ({
  onBack,
  buttonText,
  onFormSubmit,
  initialValues,
  children,
}: ParentRegistrationFormProps) => {
  return (
    <div className={classes.wrapper}>
      <Paper className={classes.form}>
        <Title size="xl" className={classes.title}>
          Parent Registration
        </Title>

        <Form
          onSubmit={onFormSubmit}
          initialValues={initialValues}
          render={({ handleSubmit }) => (
            <form onSubmit={handleSubmit}>
              <Stack>
                {children}

                <Group justify="space-between" mt="xl">
                  {onBack && (
                    <Button variant="default" onClick={onBack}>
                      Back
                    </Button>
                  )}
                  <Button
                    type="submit"
                    radius="lg"
                    className={classes.primaryButton}
                  >
                    {buttonText}
                  </Button>
                </Group>
              </Stack>
            </form>
          )}
        />
      </Paper>
    </div>
  );
};
