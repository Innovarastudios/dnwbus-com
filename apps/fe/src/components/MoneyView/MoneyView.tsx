import React from 'react';
import { Text, TextProps } from '@mantine/core';
import { Money } from 'ts-money';

export interface MoneyViewProps extends Omit<TextProps, 'children'> {
  /**
   * The Money object to display
   */
  value: Money | number | null | undefined;
  
  /**
   * Whether to show the currency symbol (default: true)
   */
  showCurrency?: boolean;
  
  /**
   * Number of decimal places to show (default: 2)
   */
  decimals?: number;
  
  /**
   * Whether to show a negative sign for negative values (default: true)
   */
  showNegative?: boolean;
  
  /**
   * Custom format function for the displayed value
   */
  format?: (value: string, currency?: string) => string;
  
  /**
   * Currency code to use when value is a number (default: 'CAD')
   */
  defaultCurrency?: string;
  
  /**
   * Locale for number formatting (default: 'en-CA')
   */
  locale?: string;
}

export function MoneyView({
  value,
  showCurrency = true,
  decimals = 2,
  showNegative = true,
  format,
  defaultCurrency = 'CAD',
  locale = 'en-CA',
  ...textProps
}: MoneyViewProps) {
  if (value === null || value === undefined) {
    return <Text {...textProps}>—</Text>;
  }

  let money: Money;
  
  // Convert number to Money object if needed
  if (typeof value === 'number') {
    // Assume the number is in cents
    money = new Money(value, defaultCurrency);
  } else {
    money = value;
  }

  // Get the amount in the major currency unit (e.g., dollars instead of cents)
  const amount = money.getAmount() / Math.pow(10, money.getCurrencyInfo().decimal_digits);
  
  // Handle negative values
  const isNegative = money.isNegative();
  const absoluteAmount = Math.abs(amount);
  
  // Use Intl.NumberFormat for proper localization
  const formatter = new Intl.NumberFormat(locale, {
    style: showCurrency ? 'currency' : 'decimal',
    currency: showCurrency ? money.currency : undefined,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  
  let displayString: string;
  
  if (showCurrency) {
    // Format with currency
    if (isNegative && showNegative) {
      // For negative values, format the positive amount and add minus sign before currency
      displayString = `-${formatter.format(absoluteAmount)}`;
    } else {
      displayString = formatter.format(showNegative ? amount : absoluteAmount);
    }
  } else {
    // Format without currency
    displayString = formatter.format(showNegative ? amount : absoluteAmount);
  }
  
  // Apply custom formatting if provided
  if (format) {
    displayString = format(displayString, money.currency);
  }
  
  return (
    <Text {...textProps}>
      {displayString}
    </Text>
  );
}

// Convenience component for inline money display
export function InlineMoney(props: MoneyViewProps & { inline?: boolean }) {
  return <MoneyView {...props} span />;
}