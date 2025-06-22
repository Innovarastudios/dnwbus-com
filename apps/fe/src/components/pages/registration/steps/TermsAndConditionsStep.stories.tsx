import type { Meta, StoryObj } from '@storybook/react';
import { TermsAndConditionsStep } from './TermsAndConditionsStep';

const meta = {
  title: 'Pages/Registration/Steps/TermsAndConditionsStep',
  component: TermsAndConditionsStep,
  parameters: {
    layout: 'padded',
  },
  decorators: [
    (Story) => (
      <div style={{ height: '600px', display: 'flex', flexDirection: 'column' }}>
        <Story />
      </div>
    ),
  ],
  argTypes: {
    onAgree: { action: 'agreed' },
  },
} satisfies Meta<typeof TermsAndConditionsStep>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    isLoading: false,
  },
};

export const Loading: Story = {
  args: {
    isLoading: true,
  },
};

export const ScrolledToBottom: Story = {
  args: {
    isLoading: false,
  },
  play: async ({ canvasElement }) => {
    // Wait for the component to render
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Find the scroll area viewport
    const viewport = canvasElement.querySelector('.mantine-ScrollArea-viewport');
    if (viewport) {
      // Scroll to bottom
      viewport.scrollTop = viewport.scrollHeight;
      
      // Trigger scroll event
      const scrollEvent = new Event('scroll', { bubbles: true });
      viewport.dispatchEvent(scrollEvent);
    }
  },
};

export const MobileView: Story = {
  args: {
    isLoading: false,
  },
  parameters: {
    viewport: {
      defaultViewport: 'mobile1',
    },
  },
};

export const TabletView: Story = {
  args: {
    isLoading: false,
  },
  parameters: {
    viewport: {
      defaultViewport: 'tablet',
    },
  },
};