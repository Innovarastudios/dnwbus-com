import React from 'react';
import { Select, SelectProps } from '@/components/inputs';

export const PREFIX_OPTIONS = [
  { value: '', label: '' },
  { value: 'Mr', label: 'Mr.' },
  { value: 'Mrs', label: 'Mrs.' },
  { value: 'Miss', label: 'Miss' },
  { value: 'Dr', label: 'Dr.' },
  { value: 'Rabbi', label: 'Rabbi' },
];

export interface PrefixSelectProps
  extends Omit<SelectProps, 'data' | 'variant'> {
  value: string | null;
  onChange: (value: string | null) => void;
  variant?: 'primary' | 'default';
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
