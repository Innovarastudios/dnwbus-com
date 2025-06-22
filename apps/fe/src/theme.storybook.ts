import { createTheme, MantineColorsTuple } from '@mantine/core';
import classes from './theme.module.css';

// Mock font objects for Storybook
export const abolition = {
  style: {
    fontFamily: 'Abolition, sans-serif',
  },
  className: '',
  variable: '--font-abolition',
};

export const roboto = {
  style: {
    fontFamily: 'Roboto, sans-serif',
  },
  className: '',
  variable: '--font-roboto',
};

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
  primaryShade: 5,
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
      styles: (
        _theme: unknown,
        params: { variant?: string; color?: string },
      ) => ({
        root: {
          ...(params.variant === 'filled' &&
            params.color === 'schoolBusYellow' && {
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-on-primary)',
              border: 'none',
              '&:hover': {
                backgroundColor: 'var(--color-primary-button-hover)',
                color: 'var(--color-on-primary)',
              },
              '&:disabled': {
                backgroundColor: 'var(--mantine-color-gray-3)',
                color: 'var(--mantine-color-gray-6)',
              },
            }),
        },
      }),
    },
    Title: {
      styles: (_theme: unknown, params: { order?: number }) => ({
        root: {
          ...(params.order === 3 && {
            fontFamily: roboto.style.fontFamily,
          }),
        },
      }),
    },
    Pagination: {
      classNames: {
        control: classes.paginationControl,
      },
    },
  },
});
