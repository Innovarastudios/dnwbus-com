import nextPlugin from 'eslint-config-next';

const config = [
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'dist/**',
      'build/**',
      '.storybook/**',
      'storybook-static/**',
      '**/*.stories.ts',
      '**/*.stories.tsx',
      '**/*.stories.js',
      '**/*.stories.jsx',
    ],
  },
  ...nextPlugin,
  {
    settings: {
      next: {
        rootDir: '.',
      },
    },
  },
];

export default config;
