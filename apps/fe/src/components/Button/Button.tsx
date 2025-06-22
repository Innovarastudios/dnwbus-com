import React from 'react';
import { clsx } from 'clsx';
import {
  createPolymorphicComponent,
  Button as MantineButton,
  type ButtonProps as MantineButtonProps,
} from '@mantine/core';
import classes from './Button.module.css';

interface _ButtonProps extends Omit<MantineButtonProps, 'variant'> {
  variant?: 'filled' | 'outline' | 'default';
}

const _Button = React.forwardRef<HTMLButtonElement, _ButtonProps>(
  ({ className, classNames, radius = 'md', ...props }, ref) => {
    return (
      <MantineButton
        ref={ref}
        radius={radius}
        className={clsx(classes.button, className)}
        classNames={{
          ...classNames,
        }}
        {...props}
      />
    );
  },
);

_Button.displayName = 'Button';

export const Button = createPolymorphicComponent<'button', _ButtonProps>(
  _Button,
);
