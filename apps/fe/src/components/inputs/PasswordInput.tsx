import React from 'react';
import { PasswordInput as MantinePasswordInput, type PasswordInputProps as MantinePasswordInputProps } from '@mantine/core';
import classes from './inputs.module.css';
import { clsx } from 'clsx';

export interface PasswordInputProps extends MantinePasswordInputProps {
  variant?: 'primary' | 'default';
}

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ variant = 'primary', classNames, ...props }, ref) => {
    const classNamesRecord = typeof classNames === 'function' ? {} : classNames || {};
    return (
      <MantinePasswordInput
        ref={ref}
        {...props}
        classNames={{
          ...classNames,
          wrapper: clsx(
            variant === 'primary' && classes.primaryWrapper,
            classNamesRecord.wrapper
          ),
          input: clsx(
            variant === 'primary' && classes.primaryInput,
            classNamesRecord.input
          ),
          innerInput: clsx(
            variant === 'primary' && classes.primaryInput,
            classNamesRecord.innerInput
          ),
          label: clsx(
            variant === 'primary' && classes.primaryLabel,
            classNamesRecord.label
          ),
          error: clsx(
            variant === 'primary' && classes.primaryError,
            classNamesRecord.error
          ),
          required: clsx(
            variant === 'primary' && classes.primaryRequired,
            classNamesRecord.required
          ),
        }}
      />
    );
  }
);

PasswordInput.displayName = 'PasswordInput';