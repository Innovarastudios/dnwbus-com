import React from 'react';
import { clsx } from 'clsx';
import {
  Select as MantineSelect,
  type SelectProps as MantineSelectProps,
} from '@mantine/core';
import classes from './inputs.module.css';

export interface SelectProps extends Omit<MantineSelectProps, 'variant'> {
  variant?: 'primary' | 'default';
}

export const Select = React.forwardRef<HTMLInputElement, SelectProps>(
  ({ variant = 'primary', classNames, styles, ...props }, ref) => {
    const classNamesRecord =
      typeof classNames === 'function' ? {} : classNames || {};

    const primaryStyles =
      variant === 'primary'
        ? {
            dropdown: {
              backgroundColor: '#ffffff',
              border: '1px solid #e5e2d9',
            },
            item: {
              color: '#1b170e',
              '&[data-hovered]': {
                backgroundColor: '#f3f0e7',
              },
              '&[data-selected]': {
                backgroundColor: '#f3f0e7',
                color: '#1b170e',
                '&[data-hovered]': {
                  backgroundColor: '#e5e2d9',
                },
              },
            },
          }
        : {};

    return (
      <MantineSelect
        ref={ref}
        {...props}
        styles={{
          ...primaryStyles,
          ...styles,
        }}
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

Select.displayName = 'Select';
