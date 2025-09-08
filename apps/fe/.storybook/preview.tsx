import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/carousel/styles.css';
import './styles.css';

import { MantineProvider } from '@mantine/core';
import { abolition, roboto, theme } from '@/theme.storybook';

import '@/styles/global.css';

import { allModes } from './modes';

export const parameters = {
  layout: 'fullscreen',
  options: {
    // showPanel: false,
  },
  backgrounds: {
    values: [
      { name: 'Dark', value: '#4c4a4b' },
      { name: 'Light', value: '#fff' },
    ],
    // 👇 Specify which background is shown by default
    default: 'Light',
  },
  viewport: {
    viewports: {
      mobile: { name: 'Mobile', styles: { width: '480px', height: '900px' } },
      desktop: {
        name: 'Desktop',
        styles: { width: '1200px', height: '900px' },
      },
    },
    defaultViewport: 'mobile',
  },
  chromatic: {
    modes: allModes,
  },
  nextjs: {
    appDirectory: true,
    navigation: {
      pathname: '/',
    },
  },
};

const BODY_CLASSES = [abolition.variable, roboto.variable];

export const decorators = [
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (renderStory: any) => {
    // Add font variable classes to body
    for (const className of BODY_CLASSES) {
      if (!document.body.classList.contains(className)) {
        document.body.classList.add(className);
      }
    }
    
    // Set CSS variables for fonts since Next.js font system doesn't work in Storybook
    const style = document.documentElement.style;
    style.setProperty('--font-abolition', 'Abolition, sans-serif');
    style.setProperty('--font-roboto', 'Roboto, sans-serif');
    
    return <MantineProvider theme={theme}>{renderStory()}</MantineProvider>;
  },
];
