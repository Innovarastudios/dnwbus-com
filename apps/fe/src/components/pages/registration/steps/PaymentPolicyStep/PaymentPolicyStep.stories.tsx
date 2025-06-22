import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { fn } from 'storybook/test';
import { PaymentPolicyStep } from './PaymentPolicyStep';

const meta = {
  component: PaymentPolicyStep,
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    acknowledged: {
      control: 'boolean',
      description: 'Whether the policy has been acknowledged',
    },
    onAcknowledgeChange: {
      action: 'acknowledgeChanged',
    },
  },
} satisfies Meta<typeof PaymentPolicyStep>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    acknowledged: false,
    onAcknowledgeChange: fn(),
  },
};

export const Acknowledged: Story = {
  args: {
    acknowledged: true,
    onAcknowledgeChange: fn(),
  },
};

const InteractivePaymentPolicy = () => {
  const [acknowledged, setAcknowledged] = useState(false);

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <PaymentPolicyStep
        acknowledged={acknowledged}
        onAcknowledgeChange={setAcknowledged}
      />
      <div
        style={{
          marginTop: '2rem',
          padding: '1rem',
          background: '#f0f0f0',
          borderRadius: '8px',
        }}
      >
        <p>Next button would be {acknowledged ? 'enabled' : 'disabled'}</p>
      </div>
    </div>
  );
};

export const Interactive: Story = {
  args: {
    acknowledged: false,
    onAcknowledgeChange: () => {},
  },
  render: () => <InteractivePaymentPolicy />,
};
