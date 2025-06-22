import React from 'react';
import { TextInput as MantineTextInput, TextInputProps as MantineTextInputProps } from '@mantine/core';
import classes from './inputs.module.scss';
import { clsx } from 'clsx';

export interface TextInputProps extends MantineTextInputProps {
  variant?: 'primary' | 'default';
}

export const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
  ({ variant = 'primary', classNames, ...props }, ref) => {
    return (
      <MantineTextInput
        ref={ref}
        {...props}
        classNames={{
          ...classNames,
          input: clsx(
            variant === 'primary' && classes.primaryInput,
            classNames?.input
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

TextInput.displayName = 'TextInput';