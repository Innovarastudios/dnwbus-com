import '@mantine/core/styles.css';

import { INITIAL_VIEWPORTS } from '@storybook/addon-viewport';
import { MantineProvider } from '@mantine/core';
import { abolition, theme } from '@/theme';

export const parameters = {
  layout: 'fullscreen',
  options: {
    showPanel: false,
  },
  viewport: {
    viewports: INITIAL_VIEWPORTS,
    defaultViewport: 'iphone6',
  },
};

export const decorators = [
  (renderStory: any) => {
    if (!document.body.classList.contains(abolition.variable)) {
      document.body.classList.add(abolition.variable);
    }
    return <MantineProvider theme={theme}>{renderStory()}</MantineProvider>;
  },
];
