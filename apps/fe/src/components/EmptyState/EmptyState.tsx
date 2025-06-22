import Image from 'next/image';
import Link from 'next/link';
import { Box, Button, Stack, Text } from '@mantine/core';
import { layoutStyles } from '@/components/admin/pages/auth/components/styles';
import { DnwTitle } from '@/components/DnwTitle';
import noData from './images/no-data.svg';
import inProgress from './images/progress.svg';

export enum IllustrationType {
  NoData = 'NoData',
  InProgress = 'InProgress',
}

function illustrationByType(type: IllustrationType) {
  switch (type) {
    case IllustrationType.NoData:
      return noData;
    case IllustrationType.InProgress:
      return inProgress;
  }
}

interface EmptyStateProps {
  title: string;
  description: string;
  buttonText: string;
  buttonHref: string;
  illustrationType: IllustrationType;
}

export const EmptyState = ({
  title,
  description,
  buttonText,
  buttonHref,
  illustrationType,
}: EmptyStateProps) => {
  return (
    <Box style={layoutStyles}>
      <Stack align="center" gap="md">
        <Image
          src={illustrationByType(illustrationType)}
          alt={illustrationType}
          width={200}
          height={200}
        />
        <DnwTitle order={2} ta="center">
          {title}
        </DnwTitle>
        <Text c="dimmed" ta="center" maw={360}>
          {description}
        </Text>
        <Button
          component={Link}
          href={buttonHref}
          size="md"
          radius="md"
          color="schoolBusYellow"
          variant="filled"
        >
          {buttonText}
        </Button>
      </Stack>
    </Box>
  );
};
