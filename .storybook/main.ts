import type { StorybookConfig } from '@storybook/nextjs';

const config: StorybookConfig = {
  core: {
    disableWhatsNewNotifications: true,
    disableTelemetry: true,
    enableCrashReports: false,
  },
  stories: ['../src/**/*.(stories|story).@(js|jsx|ts|tsx)'],
  addons: ['@storybook/addon-viewport'],
  framework: {
    name: '@storybook/nextjs',
    options: {},
  },
  staticDirs: [
    {
      from: '../src/assets',
      to: 'src/assets',
    },
  ],
};
export default config;
