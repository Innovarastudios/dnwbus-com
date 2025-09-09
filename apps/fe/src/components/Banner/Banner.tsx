'use client';

import React from 'react';
import { TbInfoCircle } from 'react-icons/tb';
import { Alert, Button, Container, Group, Text } from '@mantine/core';
import classes from './Banner.module.css';

export interface BannerProps {
  title: string;
  description?: string;
  ctaText?: string;
  ctaUrl?: string;
}

export const Banner: React.FC<BannerProps> = ({
  title,
  description,
  ctaText,
  ctaUrl,
}) => {
  return (
    <Alert
      variant="filled"
      color="blue"
      icon={<TbInfoCircle />}
      className={classes.banner}
    >
      <Container size="md">
        <Group justify="space-between" align="flex-start" wrap="nowrap">
          <div className={classes.content}>
            <Text fw={600} size="md" className={classes.title}>
              {title}
            </Text>
            {description && (
              <Text size="sm" className={classes.description}>
                {description}
              </Text>
            )}
          </div>
          {ctaText && ctaUrl && (
            <Button
              variant="outline"
              size="sm"
              color="white"
              className={classes.ctaButton}
              component="a"
              href={ctaUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {ctaText}
            </Button>
          )}
        </Group>
      </Container>
    </Alert>
  );
};
