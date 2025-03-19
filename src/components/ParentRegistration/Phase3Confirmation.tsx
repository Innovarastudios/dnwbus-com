import { Card, Grid, Group, Stack, Text, Title } from '@mantine/core';
import type { FormData } from './ParentRegistrationForm';

interface Phase3ConfirmationProps {
  formData: Partial<FormData>;
  schools: { id: number; name: string }[];
  schoolRouteOptions: {
    [schoolId: number]: {
      id: number;
      name: string;
      price_units: number;
      price_currency: string;
    }[];
  };
}

export const Phase3Confirmation = ({
  formData,
  schools,
  schoolRouteOptions,
}: Phase3ConfirmationProps) => {
  const calculateTotalPrice = () => {
    if (!formData.children) return 0;
    return formData.children.reduce((total, child) => {
      return (
        total +
        (schoolRouteOptions[Number(child.school)]?.find(
          (r) => r.id === Number(child.routeOption),
        )?.price_units || 0)
      );
    }, 0);
  };

  return (
    <Stack>
      <Title order={2}>Confirmation</Title>
      <Card withBorder>
        <Stack>
          <Title order={3}>Parent Information</Title>
          <Grid>
            <Grid.Col span={6}>
              <Text>Name:</Text>
              <Text fw={500}>
                {formData.firstName} {formData.lastName}
              </Text>
            </Grid.Col>
            <Grid.Col span={6}>
              <Text>Email:</Text>
              <Text fw={500}>{formData.email}</Text>
            </Grid.Col>
            <Grid.Col span={6}>
              <Text>Phone:</Text>
              <Text fw={500}>{formData.phone}</Text>
            </Grid.Col>
            <Grid.Col span={6}>
              <Text>Address:</Text>
              <Text fw={500}>{formData.address}</Text>
            </Grid.Col>
          </Grid>
        </Stack>
      </Card>

      <Card withBorder>
        <Stack>
          <Title order={3}>Children Information</Title>
          {formData.children?.map((child, index) => (
            <Card key={child.id} withBorder>
              <Title order={4}>Child {index + 1}</Title>
              <Grid>
                <Grid.Col span={6}>
                  <Text>Name:</Text>
                  <Text fw={500}>{child.name}</Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text>School:</Text>
                  <Text fw={500}>
                    {schools.find((s) => s.id === Number(child.school))?.name}
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text>Route:</Text>
                  <Text fw={500}>
                    {
                      schoolRouteOptions[Number(child.school)]?.find(
                        (r) => r.id === Number(child.routeOption),
                      )?.name
                    }
                  </Text>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Text>Price:</Text>
                  <Text fw={500}>
                    $
                    {
                      schoolRouteOptions[Number(child.school)]?.find(
                        (r) => r.id === Number(child.routeOption),
                      )?.price_units
                    }
                  </Text>
                </Grid.Col>
              </Grid>
            </Card>
          ))}
        </Stack>
      </Card>

      <Card withBorder>
        <Group justify="space-between">
          <Title order={3}>Total Price</Title>
          <Text size="xl" fw={700}>
            ${calculateTotalPrice()}
          </Text>
        </Group>
      </Card>
    </Stack>
  );
};
