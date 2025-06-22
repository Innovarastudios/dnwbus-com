import React from 'react';
import { clsx } from 'clsx';
import {
  TextInput as MantineTextInput,
  type TextInputProps as MantineTextInputProps,
} from '@mantine/core';
import classes from './inputs.module.css';

export interface TextInputProps extends Omit<MantineTextInputProps, 'variant'> {
  variant?: 'primary' | 'default';
}

export const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
  ({ variant = 'primary', classNames, ...props }, ref) => {
    const classNamesRecord =
      typeof classNames === 'function' ? {} : classNames || {};

    return (
      <MantineTextInput
        ref={ref}
        {...props}
        classNames={{
          ...classNamesRecord,
          wrapper: clsx(
            variant === 'primary' && classes.primaryWrapper,
            classNamesRecord.wrapper,
          ),
          input: clsx(
            variant === 'primary' && classes.primaryInput,
            classNamesRecord.input,
          ),
          label: clsx(
            variant === 'primary' && classes.primaryLabel,
            classNamesRecord.label,
          ),
          error: clsx(
            variant === 'primary' && classes.primaryError,
            classNamesRecord.error,
          ),
          required: clsx(
            variant === 'primary' && classes.primaryRequired,
            classNamesRecord.required,
          ),
        }}
      />
    );
  },
);

TextInput.displayName = 'TextInput';
