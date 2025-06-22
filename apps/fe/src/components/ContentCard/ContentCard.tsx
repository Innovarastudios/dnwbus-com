import { PropsWithChildren, ReactNode } from 'react';
import { Card } from '@mantine/core';
import classes from './ContentCard.module.css';

export type ContentCardProps = PropsWithChildren<{
  title: ReactNode;
}>;

export const ContentCard = ({ title, children }: ContentCardProps) => {
  return (
    <Card radius="xl" className={classes.card}>
      {title}
      {children}
    </Card>
  );
};
