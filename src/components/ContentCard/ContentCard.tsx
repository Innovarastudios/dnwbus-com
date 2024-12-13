import { PropsWithChildren, ReactNode } from 'react';
import classes from './ContentCard.module.scss';
import { Card, Text } from '@mantine/core';

export type ContentCardProps = PropsWithChildren<{
  title: ReactNode;
}>;

export const ContentCard = ({ title, children }: ContentCardProps) => {
  return (
    <Card radius="xl" className={classes.card}>
      {title}
      <Text size="lg">{children}</Text>
    </Card>
  );
};
