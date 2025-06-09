import Image from 'next/image';
import Link from 'next/link';
import { Box, Button, Stack, Text, Title } from '@mantine/core';
import { layoutStyles } from '@/components/admin/pages/auth/components/styles';
import noData from './images/no-data.svg';

export const EmptyState = () => {
  return (
    <Box style={layoutStyles}>
      <Stack align="center" gap="md">
        <Image src={noData} alt="No data" width={200} height={200} />
        <Title order={2} ta="center">
          Let&apos;s get you registered
        </Title>
        <Text c="dimmed" ta="center" maw={360}>
          You haven&apos;t registered yet for the 2025-2026 school year. Once
          you register, you&apos;ll be able to view and manage your registration
          here.
        </Text>
        <Button
          component={Link}
          href="/portal/register"
          size="md"
          radius="md"
          color="schoolBusYellow"
        >
          Register Now
        </Button>
      </Stack>
    </Box>
  );
};
