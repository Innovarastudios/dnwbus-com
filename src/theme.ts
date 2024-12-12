import { Roboto } from 'next/font/google';
import localFont from 'next/font/local';
import { createTheme, MantineColorsTuple } from '@mantine/core';


export const abolition = localFont({
  src: './assets/fonts/Abolition-Regular2.woff2',
  display: 'swap',
  variable: '--font-abolition',
});

export const roboto = Roboto({
  subsets: ['latin'],
  display: 'swap',
  weight: ['300', '400', '700', '900'],
  variable: '--font-roboto',
});

/**
 * School bus yellow color palette based on #edb12b
 *
 * generated from https://mantine.dev/colors-generator
 */
const schoolBusYellow: MantineColorsTuple = [
  '#fff8e1',
  '#fdefce',
  '#f8dda1',
  '#f3cb6f',
  '#efbb45',
  '#edb12a',
  '#ecac19',
  '#d29609',
  '#bb8500',
  '#a27200',
];

export const theme = createTheme({
  colors: {
    schoolBusYellow,
  },
  primaryColor: 'schoolBusYellow',
  fontFamily: roboto.style.fontFamily,
  headings: {
    fontFamily: abolition.style.fontFamily,
  },
});
