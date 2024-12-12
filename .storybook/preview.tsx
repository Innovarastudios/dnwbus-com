import '@mantine/core/styles.css';

import { INITIAL_VIEWPORTS } from '@storybook/addon-viewport';
import { MantineProvider } from '@mantine/core';
import { abolition, roboto, theme } from '@/theme';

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

const BODY_CLASSES = [abolition.variable, roboto.variable];

export const decorators = [
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (renderStory: any) => {
    for (const className of BODY_CLASSES) {
      if (!document.body.classList.contains(className)) {
        document.body.classList.add(className);
      }
    }
    return <MantineProvider theme={theme}>{renderStory()}</MantineProvider>;
  },
];
