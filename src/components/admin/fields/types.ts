import type { ConfigType } from 'dayjs';
import type { ReactNode } from 'react';
import type {
  RefineFieldBooleanProps,
  RefineFieldDateProps,
  RefineFieldEmailProps,
  RefineFieldFileProps,
  RefineFieldMarkdownProps,
  RefineFieldNumberProps,
  RefineFieldTagProps,
  RefineFieldTextProps,
  RefineFieldUrlProps,
} from '@refinedev/ui-types';
import { IconBaseProps } from 'react-icons/lib';
import type { Options } from 'react-markdown';
import type {
  AnchorProps,
  ChipProps,
  TextProps,
  TooltipProps,
} from '@mantine/core';

export type BooleanFieldProps = RefineFieldBooleanProps<
  unknown,
  Omit<TooltipProps, 'label' | 'children'>,
  { svgIconProps?: Omit<IconBaseProps, 'ref'> }
>;

export type DateFieldProps = RefineFieldDateProps<ConfigType, TextProps>;

export type EmailFieldProps = RefineFieldEmailProps<ReactNode, AnchorProps>;

export type FileFieldProps = RefineFieldFileProps<TextProps>;

export type MarkdownFieldProps = RefineFieldMarkdownProps<
  string | undefined,
  Partial<Options>
>;

export type NumberFieldProps = RefineFieldNumberProps<ReactNode, TextProps>;

export type TagFieldProps = RefineFieldTagProps<
  ReactNode,
  Omit<ChipProps, 'children'>
>;

export type TextFieldProps = RefineFieldTextProps<ReactNode, TextProps>;

export type UrlFieldProps = RefineFieldUrlProps<
  string | undefined,
  AnchorProps & TextProps,
  {
    title?: string;
  }
>;
