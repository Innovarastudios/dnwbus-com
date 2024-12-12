'use client';

import { Roboto } from 'next/font/google';
import localFont from 'next/font/local';
import { createTheme } from '@mantine/core';

export const abolition = localFont({
  src: './assets/fonts/Abolition-Regular2.woff2',
  display: 'swap',
  variable: '--font-abolition',
});

export const roboto = Roboto({
  subsets: ['latin'],
  display: 'swap',
  weight: ['300', '400', '700', '900'],
});

export const theme = createTheme({
  fontFamily: roboto.style.fontFamily,
  headings: {
    fontFamily: abolition.style.fontFamily,
  },
});
