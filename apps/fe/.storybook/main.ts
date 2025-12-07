import type { StorybookConfig } from '@storybook/nextjs-vite';
import { mergeConfig } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';

const config: StorybookConfig = {
  framework: '@storybook/nextjs-vite',
  stories: [
    '../src/**/*.stories.@(js|jsx|ts|tsx|mdx)',
    '../src/**/*.story.@(js|jsx|ts|tsx|mdx)',
  ],
  addons: ['@storybook/addon-docs'],
  staticDirs: ['../src/assets/fonts'],
  viteFinal: async (config) => {
    return mergeConfig(config, {
      plugins: [tsconfigPaths()],
      define: {
        'process.env.CHROMATIC': JSON.stringify(process.env.CHROMATIC),
        'process.env.STORYBOOK': JSON.stringify(process.env.STORYBOOK),
        'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV),
      },
    });
  },
};
export default config;
