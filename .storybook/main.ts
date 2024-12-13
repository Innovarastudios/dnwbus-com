import path from 'node:path';
import type { StorybookConfig } from '@storybook/nextjs';


const config: StorybookConfig = {
  core: {
    disableWhatsNewNotifications: true,
    disableTelemetry: true,
    enableCrashReports: false,
  },
  stories: ['../src/**/*.(stories|story).@(js|jsx|ts|tsx)'],
  addons: ['@storybook/addon-viewport', '@storybook/addon-backgrounds'],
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
  webpackFinal: async (config) => {
    if (config.resolve) {
      config.resolve.alias = {
        ...config.resolve.alias,
        '@': path.resolve(__dirname, '../src'),
      };
    }
    return config;
  },
};
export default config;