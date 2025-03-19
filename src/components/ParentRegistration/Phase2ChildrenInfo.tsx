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
import type { FormData } from './ParentRegistrationForm';

interface Phase2ChildrenInfoProps {
  formData: Partial<FormData>;
  schools: { value: string; label: string }[];
  routes: { [schoolId: string]: { value: string; label: string }[] };
  onAddChild: () => void;
  onRemoveChild: (childId: string) => void;
}

export const Phase2ChildrenInfo = ({
  formData,
  schools,
  routes,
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
            name={`children.${index}.school`}
            validate={(val) => (!val ? 'Required' : null)}
            render={({ input, meta }) => (
              <Select
                required
                label="School"
                data={schools}
                {...input}
                error={meta.touched && meta.error}
                data-testid={`school-select-${index}`}
              />
            )}
          />
          {child.school && (
            <Field
              name={`children.${index}.route`}
              validate={(val) => (!val ? 'Required' : null)}
              render={({ input, meta }) => (
                <Select
                  required
                  label="Route"
                  data={routes[child.school] || []}
                  {...input}
                  error={meta.touched && meta.error}
                  data-testid={`route-select-${index}`}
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
