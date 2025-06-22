import React from 'react';
import { PasswordInput as MantinePasswordInput, PasswordInputProps as MantinePasswordInputProps } from '@mantine/core';
import classes from './inputs.module.scss';
import { clsx } from 'clsx';

export interface PasswordInputProps extends MantinePasswordInputProps {
  variant?: 'primary' | 'default';
}

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ variant = 'primary', classNames, ...props }, ref) => {
    return (
      <MantinePasswordInput
        ref={ref}
        {...props}
        classNames={{
          ...classNames,
          input: clsx(
            variant === 'primary' && classes.primaryInput,
            classNames?.input
          ),
          innerInput: clsx(
            variant === 'primary' && classes.primaryInput,
            classNames?.innerInput
          ),
          label: clsx(
            variant === 'primary' && classes.primaryLabel,
            classNames?.label
          ),
          error: clsx(
            variant === 'primary' && classes.primaryError,
            classNames?.error
          ),
          required: clsx(
            variant === 'primary' && classes.primaryRequired,
            classNames?.required
          ),
        }}
      />
    );
  }
);

PasswordInput.displayName = 'PasswordInput';