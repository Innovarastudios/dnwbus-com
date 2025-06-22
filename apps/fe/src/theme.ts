import { Roboto } from 'next/font/google';
import localFont from 'next/font/local';
import { createTheme, MantineColorsTuple } from '@mantine/core';
import classes from './theme.module.css';

export const abolition = localFont({
  src: '../public/assets/fonts/abolition-normal.woff2',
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

/**
 * Stop sign red color palette based on #c62730
 *
 * generated from https://mantine.dev/colors-generator
 */
const stopSignRed: MantineColorsTuple = [
  '#ffebed',
  '#fad6d8',
  '#efacb0',
  '#e57f84',
  '#dc585f',
  '#d74048',
  '#d6333c',
  '#be252e',
  '#aa1e28',
  '#951320',
];

export const theme = createTheme({
  colors: {
    schoolBusYellow,
    stopSignRed,
  },
  primaryColor: 'schoolBusYellow',
  fontFamily: roboto.style.fontFamily,
  headings: {
    fontFamily: abolition.style.fontFamily,
  },
  fontSizes: {
    xs: '0.875rem', // 14px
    sm: '1rem', // 16px
    md: '1.125rem', // 18px (increased from default 16px)
    lg: '1.25rem', // 20px
    xl: '1.5rem', // 24px
  },
  components: {
    Button: {
      defaultProps: {
        variant: 'filled',
      },
    },
    Title: {
      // Note: Dynamic styles based on params are not supported in RSC
      // This would need to be handled differently if h3 titles need different font
    },
    Pagination: {
      classNames: {
        control: classes.paginationControl,
      },
    },
  },
});
