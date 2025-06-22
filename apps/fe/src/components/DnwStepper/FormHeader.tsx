import React from 'react';
import { Stack, Text } from '@mantine/core';
import classes from './DnwStepper.module.css';

export interface FormHeaderProps {
  title?: string;
  subtitle?: string;
}

export const FormHeader: React.FC<FormHeaderProps> = ({
  title = 'School Bus Registration',
  subtitle = 'Follow the steps to complete your registration.',
}) => {
  return (
    <Stack gap={4} align="center">
      <Text className={classes.title} size="xl" fw={600}>
        {title}
      </Text>
      <Text className={classes.subtitle} size="sm" c="dimmed">
        {subtitle}
      </Text>
    </Stack>
  );
};
