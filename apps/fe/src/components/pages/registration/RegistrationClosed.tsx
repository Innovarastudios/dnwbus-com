'use client';

import { Container, Paper, Stack, Text, Title } from '@mantine/core';

export function RegistrationClosed() {
  return (
    <Container size="sm" py="xl">
      <Paper shadow="md" p="xl" radius="md" withBorder>
        <Stack align="center" gap="lg">
          <Title order={2} ta="center">
            Registration is Currently Closed
          </Title>
          <Text ta="center" c="dimmed" size="lg">
            We are not accepting registrations at this time. Please check back
            later or contact the office for more information.
          </Text>
          <Text ta="center" size="sm" c="dimmed">
            Email:{' '}
            <a href="mailto:office@dnwbus.com" style={{ color: 'inherit' }}>
              office@dnwbus.com
            </a>
          </Text>
        </Stack>
      </Paper>
    </Container>
  );
}
