import React from 'react';
import { useExportButton } from '@refinedev/core';
import {
  RefineButtonClassNames,
  RefineButtonTestIds,
} from '@refinedev/ui-types';
import { TbFileExport } from 'react-icons/tb';
import {
  ActionIcon,
  Button,
  type ActionIconProps,
  type ButtonVariant,
} from '@mantine/core';
import { mapButtonVariantToActionIconVariant } from '@/lib/utils/button';
import type { ExportButtonProps } from '../types';

/**
 * `<ExportButton>` uses Mantine {@link https://mantine.dev/core/button `<Button> `} component with a default export icon and a default text with "Export".
 * It only has presentational value.
 *
 * @see {@link https://refine.dev/docs/api-reference/mantine/components/buttons/export-button} for more details.
 */
export const ExportButton: React.FC<ExportButtonProps> = ({
  hideText = false,
  children,
  loading = false,
  svgIconProps,
  ...rest
}) => {
  const { label } = useExportButton();

  const { variant, ...commonProps } = rest;

  return hideText ? (
    <ActionIcon
      {...(variant
        ? {
            variant: mapButtonVariantToActionIconVariant(
              variant as ButtonVariant,
            ),
          }
        : { variant: 'default' })}
      loading={loading}
      aria-label={label}
      data-testid={RefineButtonTestIds.ExportButton}
      className={RefineButtonClassNames.ExportButton}
      {...(commonProps as ActionIconProps)}
    >
      <TbFileExport size={18} {...svgIconProps} />
    </ActionIcon>
  ) : (
    <Button
      variant="default"
      loading={loading}
      leftSection={<TbFileExport size={18} {...svgIconProps} />}
      data-testid={RefineButtonTestIds.ExportButton}
      className={RefineButtonClassNames.ExportButton}
      {...rest}
    >
      {children ?? label}
    </Button>
  );
};
