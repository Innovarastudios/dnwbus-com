import { PropsWithChildren, ReactNode } from 'react';
import classes from './ContentCard.module.scss';
import { Card, Text } from '@mantine/core';

export type ContentCardProps = PropsWithChildren<{
  title: ReactNode;
}>;

export const ContentCard = ({ title, children }: ContentCardProps) => {
  return (
    <Card radius="xl" className={classes.card}>
      <Text size="lg" fw={900} mb="xs">
        {title}
      </Text>
      <Text size="lg">{children}</Text>
    </Card>
  );
};
