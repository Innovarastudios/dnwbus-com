import React from 'react';

import '@/styles/global.scss';
// Import styles of packages that you've installed.
// All packages except `@mantine/hooks` require styles imports
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';

import { HighlightInit } from '@highlight-run/next/client';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import {
  ColorSchemeScript,
  mantineHtmlProps,
  MantineProvider,
} from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { ErrorBoundary } from '@/components/ErrorBoundary/ErrorBoundary';
import { config } from '@/lib/config';
import { abolition, roboto, theme } from '@/theme';

export const metadata = {
  title:
    'Darchei Noam Ways - Your Partner in Safe, Reliable School Bus Transportation',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <HighlightInit
        projectId={config.highlight.projectId}
        serviceName={config.highlight.serviceName}
        tracingOrigins
        networkRecording={{
          enabled: true,
          recordHeadersAndBody: true,
        }}
        excludedHostnames={['localhost']}
      />
      <html lang="en" {...mantineHtmlProps}>
        <head>
          <ColorSchemeScript />
        </head>
        <body className={`${abolition.variable} ${roboto.variable}`}>
          <div id="__next">
            <ErrorBoundary>
              <MantineProvider theme={theme}>
                <Notifications />
                {children}
              </MantineProvider>
              <Analytics />
              <SpeedInsights />
            </ErrorBoundary>
          </div>
        </body>
      </html>
    </>
  );
}
