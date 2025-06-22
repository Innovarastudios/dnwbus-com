import React from 'react';
import { Button as MantineButton, ButtonProps as MantineButtonProps } from '@mantine/core';
import classes from './Button.module.scss';
import { clsx } from 'clsx';

export interface ButtonProps extends MantineButtonProps {
  variant?: 'filled' | 'outline' | 'default';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, classNames, radius = 'lg', ...props }, ref) => {
    return (
      <MantineButton
        ref={ref}
        radius={radius}
        className={clsx(classes.button, className)}
        classNames={{
          ...classNames,
          root: clsx(classes.root, classNames?.root),
        }}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';