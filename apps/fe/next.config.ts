import type { NextConfig } from 'next';
import { withHighlightConfig } from '@highlight-run/next/config';

const nextConfig: NextConfig = {
  reactStrictMode: false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  serverExternalPackages: ['@highlight-run/node', 'require-in-the-middle'],
  experimental: {
    optimizePackageImports: ['@mantine/core', '@mantine/hooks'],
  },
};

export default withHighlightConfig(nextConfig);
