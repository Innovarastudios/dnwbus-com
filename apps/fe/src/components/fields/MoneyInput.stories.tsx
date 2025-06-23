import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Code, Stack, Text } from '@mantine/core';
import { MoneyInput } from './MoneyInput';

const meta: Meta<typeof MoneyInput> = {
  title: 'Fields/MoneyInput',
  component: MoneyInput,
  parameters: {
    layout: 'centered',
  },
  decorators: [
    (Story) => (
      <div style={{ width: 400, padding: 20 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof MoneyInput>;

// Interactive story that shows the value in cents
function MoneyInputWithValue() {
  const [value, setValue] = useState<number | null>(2500); // $25.00

  return (
    <Stack>
      <MoneyInput
        label="Price"
        description="Enter a price in dollars"
        placeholder="0.00"
        value={value}
        onChange={setValue}
      />
      <Stack gap="xs">
        <Text size="sm" c="dimmed">
          Value in cents: <Code>{value ?? 'null'}</Code>
        </Text>
        <Text size="sm" c="dimmed">
          Display value:{' '}
          <Code>${value ? (value / 100).toFixed(2) : '0.00'}</Code>
        </Text>
      </Stack>
    </Stack>
  );
}

export const Default: Story = {
  args: {
    label: 'Price',
    placeholder: '0.00',
    description: 'Enter a price',
  },
};

export const WithValue: Story = {
  args: {
    label: 'Base Price',
    value: 9999, // $99.99
    placeholder: '0.00',
  },
};

export const Interactive: Story = {
  render: () => <MoneyInputWithValue />,
};

export const Required: Story = {
  args: {
    label: 'Required Price',
    placeholder: '0.00',
    required: true,
    withAsterisk: true,
  },
};

export const WithError: Story = {
  args: {
    label: 'Price',
    placeholder: '0.00',
    error: 'Price is required',
    value: null,
  },
};

export const Disabled: Story = {
  args: {
    label: 'Disabled Price',
    value: 5000, // $50.00
    disabled: true,
  },
};

export const AllowNegative: Story = {
  args: {
    label: 'Adjustment',
    placeholder: '0.00',
    description: 'Can be positive or negative',
    allowNegative: true,
  },
};

export const LargeAmount: Story = {
  args: {
    label: 'Large Amount',
    value: 999999, // $9,999.99
    placeholder: '0.00',
  },
};

export const WithHelperText: Story = {
  args: {
    label: 'Door-to-Door Base Price',
    description: 'Base fee for the first child in a family',
    placeholder: '0.00',
    value: 1500, // $15.00
  },
};

function MoneyInputInForm() {
  const [basePrice, setBasePrice] = useState<number | null>(25000); // $250.00
  const [additionalPrice, setAdditionalPrice] = useState<number | null>(15000); // $150.00

  return (
    <Stack>
      <MoneyInput
        label="Base Price"
        description="Standard route price"
        placeholder="0.00"
        value={basePrice}
        onChange={setBasePrice}
        required
        withAsterisk
      />
      <MoneyInput
        label="Door-to-Door Base Price - First Child"
        description="Base door-to-door fee for the first child in a family"
        placeholder="0.00"
        value={additionalPrice}
        onChange={setAdditionalPrice}
      />
      <Stack gap="xs" mt="md">
        <Text size="sm" fw={500}>
          Form Values:
        </Text>
        <Code block>
          {JSON.stringify(
            {
              basePrice,
              additionalPrice,
              totalFirstChild:
                basePrice && additionalPrice
                  ? basePrice + additionalPrice
                  : null,
            },
            null,
            2,
          )}
        </Code>
      </Stack>
    </Stack>
  );
}

export const InForm: Story = {
  render: () => <MoneyInputInForm />,
};
