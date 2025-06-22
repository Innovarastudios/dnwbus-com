import type { Meta, StoryObj } from '@storybook/react';
import { TermsAndConditionsStep } from './TermsAndConditionsStep';

const meta = {
  component: TermsAndConditionsStep,
  decorators: [
    (Story) => (
      <div
        style={{
          height: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          padding: '1rem',
        }}
      >
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
          }}
        >
          <Story />
        </div>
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
    onAgree: () => console.log('Agreed'),
    isLoading: false,
  },
};

export const Loading: Story = {
  args: {
    onAgree: () => console.log('Agreed'),
    isLoading: true,
  },
};

export const ScrolledToBottom: Story = {
  args: {
    onAgree: () => console.log('Agreed'),
    isLoading: false,
  },
  play: ({ canvasElement }) => {
    // Wait for the component to render then scroll to bottom
    setTimeout(() => {
      // Find the scroll area viewport
      const viewport = canvasElement.querySelector(
        '.mantine-ScrollArea-viewport',
      );
      if (viewport) {
        // Scroll to bottom
        viewport.scrollTop = viewport.scrollHeight;

        // Trigger scroll event
        const scrollEvent = new Event('scroll', { bubbles: true });
        viewport.dispatchEvent(scrollEvent);
      }
    }, 500);
  },
};

export const MobileView: Story = {
  args: {
    onAgree: () => console.log('Agreed'),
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
    onAgree: () => console.log('Agreed'),
    isLoading: false,
  },
  parameters: {
    viewport: {
      defaultViewport: 'tablet',
    },
  },
};
