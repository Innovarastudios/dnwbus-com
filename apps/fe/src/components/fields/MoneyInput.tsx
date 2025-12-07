'use client';

import { forwardRef, useEffect, useState } from 'react';
import { TbCurrencyDollar } from 'react-icons/tb';
import { TextInput, TextInputProps } from '@mantine/core';

export interface MoneyInputProps
  extends Omit<TextInputProps, 'value' | 'onChange'> {
  value?: number | null; // Value in cents
  onChange?: (value: number | null) => void;
  currency?: string;
  allowNegative?: boolean;
}

function formatMoney(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) return '';
  const dollars = Math.abs(cents) / 100;
  return dollars.toFixed(2);
}

function parseMoney(value: string): number | null {
  // Remove any non-numeric characters except decimal point
  const cleaned = value.replace(/[^0-9.-]/g, '');

  if (cleaned === '' || cleaned === '-') return null;

  const parsed = parseFloat(cleaned);
  if (isNaN(parsed)) return null;

  // Convert to cents
  return Math.round(parsed * 100);
}

export const MoneyInput = forwardRef<HTMLInputElement, MoneyInputProps>(
  ({ value, onChange, allowNegative = false, ...props }, ref) => {
    const [displayValue, setDisplayValue] = useState(() => formatMoney(value));
    const [isFocused, setIsFocused] = useState(false);

    // Update display value when prop value changes (and not focused)
    useEffect(() => {
      if (!isFocused) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setDisplayValue(formatMoney(value));
      }
    }, [value, isFocused]);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = event.target.value;

      // Allow typing negative sign at the beginning
      if (!allowNegative && inputValue.startsWith('-')) {
        return;
      }

      // Allow clearing the field
      if (inputValue === '') {
        setDisplayValue('');
        onChange?.(null);
        return;
      }

      // Allow typing decimal numbers
      const regex = allowNegative ? /^-?\d*\.?\d{0,2}$/ : /^\d*\.?\d{0,2}$/;
      if (regex.test(inputValue)) {
        setDisplayValue(inputValue);
        const cents = parseMoney(inputValue);
        onChange?.(cents);
      }
    };

    const handleBlur = () => {
      setIsFocused(false);
      // Format the value on blur
      setDisplayValue(formatMoney(value));
    };

    const handleFocus = () => {
      setIsFocused(true);
    };

    return (
      <TextInput
        {...props}
        ref={ref}
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onFocus={handleFocus}
        leftSection={<TbCurrencyDollar size={16} />}
        inputMode="decimal"
      />
    );
  },
);

MoneyInput.displayName = 'MoneyInput';
