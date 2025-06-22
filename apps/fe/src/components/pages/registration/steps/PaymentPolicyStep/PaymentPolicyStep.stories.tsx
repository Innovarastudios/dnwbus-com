import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { PaymentPolicyStep } from './PaymentPolicyStep';

const meta = {
  title: 'Pages/Registration/Steps/PaymentPolicyStep',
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
  },
};

export const Acknowledged: Story = {
  args: {
    acknowledged: true,
  },
};

export const Interactive: Story = {
  render: () => {
    const [acknowledged, setAcknowledged] = useState(false);
    
    return (
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <PaymentPolicyStep 
          acknowledged={acknowledged}
          onAcknowledgeChange={setAcknowledged}
        />
        <div style={{ marginTop: '2rem', padding: '1rem', background: '#f0f0f0', borderRadius: '8px' }}>
          <p>Next button would be {acknowledged ? 'enabled' : 'disabled'}</p>
        </div>
      </div>
    );
  },
};