import React from 'react';
import { Button as MantineButton, type ButtonProps as MantineButtonProps, createPolymorphicComponent } from '@mantine/core';
import classes from './Button.module.scss';
import { clsx } from 'clsx';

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
  }
);

_Button.displayName = 'Button';

export const Button = createPolymorphicComponent<'button', _ButtonProps>(_Button);