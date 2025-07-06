import type { Meta, StoryObj } from '@storybook/react';
import { Money } from 'ts-money';
import { MoneyView } from './MoneyView';

const meta = {
  title: 'Components/MoneyView',
  component: MoneyView,
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    showCurrency: {
      control: 'boolean',
      description: 'Whether to show the currency symbol',
    },
    decimals: {
      control: { type: 'number', min: 0, max: 4 },
      description: 'Number of decimal places to show',
    },
    showNegative: {
      control: 'boolean',
      description: 'Whether to show negative sign for negative values',
    },
  },
} satisfies Meta<typeof MoneyView>;

export default meta;
type Story = StoryObj<typeof meta>;

// Create Money objects for stories
const priceInCents = 75000; // $750.00
const smallPrice = 299; // $2.99
const largePrice = 1234567; // $12,345.67
const negativePrice = -5000; // -$50.00

export const Default: Story = {
  name: 'Default ($750.00)',
  args: {
    value: new Money(priceInCents, 'CAD'),
  },
};

export const WithoutCurrency: Story = {
  name: 'Without Currency (750.00)',
  args: {
    value: new Money(priceInCents, 'CAD'),
    showCurrency: false,
  },
};

export const NoDecimals: Story = {
  name: 'No Decimals ($750)',
  args: {
    value: new Money(priceInCents, 'CAD'),
    decimals: 0,
  },
};

export const SmallAmount: Story = {
  name: 'Small Amount ($2.99)',
  args: {
    value: new Money(smallPrice, 'CAD'),
  },
};

export const LargeAmount: Story = {
  name: 'Large Amount with Commas ($12,345.67)',
  args: {
    value: new Money(largePrice, 'CAD'),
  },
};

export const NegativeAmount: Story = {
  name: 'Negative Amount (-$50.00)',
  args: {
    value: new Money(negativePrice, 'CAD'),
  },
};

export const NegativeWithoutSign: Story = {
  name: 'Negative Without Sign ($50.00)',
  args: {
    value: new Money(negativePrice, 'CAD'),
    showNegative: false,
  },
};

export const USDCurrency: Story = {
  args: {
    value: new Money(priceInCents, 'CAD'),
  },
};

export const EuroCurrency: Story = {
  args: {
    value: new Money(priceInCents, 'EUR'),
  },
};

export const NumberInput: Story = {
  name: 'With Number Input (cents)',
  args: {
    value: 45000, // 45000 cents = $450.00
    defaultCurrency: 'CAD',
  },
};

export const NullValue: Story = {
  args: {
    value: null,
  },
};

export const CustomFormat: Story = {
  args: {
    value: new Money(priceInCents, 'CAD'),
    format: (value, currency) => `${currency} ${value}`,
  },
};

export const Styled: Story = {
  args: {
    value: new Money(priceInCents, 'CAD'),
    size: 'xl',
    fw: 700,
    c: 'schoolBusYellow',
  },
};

export const FrenchCanadian: Story = {
  name: 'French Canadian Locale (750,00 $)',
  args: {
    value: new Money(priceInCents, 'CAD'),
    locale: 'fr-CA',
  },
};

export const USLocale: Story = {
  name: 'US Locale ($750.00 USD)',
  args: {
    value: new Money(priceInCents, 'CAD'),
    locale: 'en-US',
  },
};

export const InlineUsage: Story = {
  render: () => (
    <div>
      The total price is{' '}
      <MoneyView value={new Money(priceInCents, 'CAD')} span /> (or{' '}
      <MoneyView
        value={new Money(priceInCents, 'CAD')}
        span
        showCurrency={false}
      />{' '}
      without currency symbol).
    </div>
  ),
};

export const FormattingComparison: Story = {
  name: 'Formatting Comparison',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div>
        <strong>Large positive amount:</strong>{' '}
        <MoneyView value={new Money(1234567, 'CAD')} />
      </div>
      <div>
        <strong>Large negative amount:</strong>{' '}
        <MoneyView value={new Money(-1234567, 'CAD')} />
      </div>
      <div>
        <strong>Small amount:</strong>{' '}
        <MoneyView value={new Money(99, 'CAD')} />
      </div>
      <div>
        <strong>Zero:</strong> <MoneyView value={new Money(0, 'CAD')} />
      </div>
      <div>
        <strong>French formatting:</strong>{' '}
        <MoneyView value={new Money(1234567, 'CAD')} locale="fr-CA" />
      </div>
    </div>
  ),
};
