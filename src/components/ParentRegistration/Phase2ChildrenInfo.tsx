import { Field } from 'react-final-form';
import {
  Button,
  Card,
  Group,
  Select,
  Stack,
  TextInput,
  Title,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import type { FormData } from './ParentRegistrationForm';

interface School {
  id: number;
  name: string;
}

interface RouteOption {
  id: number;
  name: string;
  price_units: number;
  price_currency: string;
}

interface Phase2ChildrenInfoProps {
  formData: Partial<FormData>;
  schools: School[];
  schoolRouteOptions: { [schoolId: number]: RouteOption[] };
  onAddChild: () => void;
  onRemoveChild: (childId: string) => void;
}

export const Phase2ChildrenInfo = ({
  formData,
  schools,
  schoolRouteOptions,
  onAddChild,
  onRemoveChild,
}: Phase2ChildrenInfoProps) => (
  <Stack>
    <Title order={2}>Children Information</Title>
    {formData.children?.map((child, index) => (
      <Card key={child.id} withBorder>
        <Group justify="space-between" mb="md">
          <Title order={3}>Child {index + 1}</Title>
          {index > 0 && (
            <Button
              color="red"
              variant="subtle"
              onClick={() => onRemoveChild(child.id)}
            >
              Remove
            </Button>
          )}
        </Group>
        <Stack>
          <Field
            name={`children.${index}.name`}
            validate={(val) => (!val ? 'Required' : null)}
            render={({ input, meta }) => (
              <TextInput
                required
                label="Child's Name"
                {...input}
                error={meta.touched && meta.error}
              />
            )}
          />
          <Field
            name={`children.${index}.dateOfBirth`}
            validate={(val) => (!val ? 'Required' : null)}
            render={({ input, meta }) => (
              <DateInput
                required
                label="Date of Birth"
                placeholder="Select date"
                {...input}
                error={meta.touched && meta.error}
              />
            )}
          />
          <Field
            name={`children.${index}.school`}
            validate={(val) => (!val ? 'Required' : null)}
            render={({ input, meta }) => (
              <Select
                required
                label="School"
                data={schools.map((s) => ({
                  value: s.id.toString(),
                  label: s.name,
                }))}
                {...input}
                error={meta.touched && meta.error}
                data-testid={`school-select-${index}`}
              />
            )}
          />
          {child.school && (
            <Field
              name={`children.${index}.routeOption`}
              validate={(val) => (!val ? 'Required' : null)}
              render={({ input, meta }) => (
                <Select
                  required
                  label="Route Option"
                  data={
                    schoolRouteOptions[Number(child.school)]?.map((option) => ({
                      value: option.id.toString(),
                      label: `${option.name} (${option.price_units} ${option.price_currency})`,
                    })) || []
                  }
                  {...input}
                  error={meta.touched && meta.error}
                  data-testid={`route-option-select-${index}`}
                />
              )}
            />
          )}
        </Stack>
      </Card>
    ))}
    <Button variant="outline" onClick={onAddChild}>
      Add Another Child
    </Button>
  </Stack>
);
