import React from 'react';
import { Select, SelectProps } from '@mantine/core';

export const PREFIX_OPTIONS = [
  { value: '', label: '' },
  { value: 'Mr', label: 'Mr.' },
  { value: 'Mrs', label: 'Mrs.' },
  { value: 'Miss', label: 'Miss' },
  { value: 'Dr', label: 'Dr.' },
  { value: 'Rabbi', label: 'Rabbi' },
];

export interface PrefixSelectProps extends Omit<SelectProps, 'data'> {
  value: string | null;
  onChange: (value: string | null) => void;
}

export function PrefixSelect({ value, onChange, ...props }: PrefixSelectProps) {
  return (
    <Select
      data={PREFIX_OPTIONS}
      value={value}
      onChange={onChange}
      {...props}
    />
  );
}
