import React from 'react';
import { useCreateButton } from '@refinedev/core';
import {
  RefineButtonClassNames,
  RefineButtonTestIds,
} from '@refinedev/ui-types';
import { TbSquarePlus } from 'react-icons/tb';
import {
  ActionIcon,
  Button,
  type ActionIconProps,
  type ButtonVariant,
} from '@mantine/core';
import { mapButtonVariantToActionIconVariant } from '@/lib/utils/button';
import type { CreateButtonProps } from '../types';

export const CreateButton: React.FC<CreateButtonProps> = ({
  resource: resourceNameFromProps,
  hideText = false,
  accessControl,
  svgIconProps,
  meta,
  children,
  onClick,
  ...rest
}) => {
  const { to, label, title, disabled, hidden, LinkComponent } = useCreateButton(
    {
      resource: resourceNameFromProps,
      accessControl,
      meta,
    },
  );

  const isDisabled = disabled || rest.disabled;
  const isHidden = hidden || rest.hidden;

  if (isHidden) return null;

  const { variant, ...commonProps } = rest;

  return (
    <LinkComponent
      to={to}
      replace={false}
      onClick={(e: React.PointerEvent<HTMLButtonElement>) => {
        if (isDisabled) {
          e.preventDefault();
          return;
        }
        if (onClick) {
          e.preventDefault();
          onClick(e);
        }
      }}
    >
      {hideText ? (
        <ActionIcon
          title={title}
          disabled={isDisabled}
          aria-label={label}
          color="primary"
          {...(variant
            ? {
                variant: mapButtonVariantToActionIconVariant(
                  variant as ButtonVariant,
                ),
              }
            : { variant: 'filled' })}
          data-testid={RefineButtonTestIds.CreateButton}
          className={RefineButtonClassNames.CreateButton}
          {...(commonProps as ActionIconProps)}
        >
          <TbSquarePlus size={18} {...svgIconProps} />
        </ActionIcon>
      ) : (
        <Button
          disabled={isDisabled}
          leftSection={<TbSquarePlus size={18} {...svgIconProps} />}
          title={title}
          data-testid={RefineButtonTestIds.CreateButton}
          className={RefineButtonClassNames.CreateButton}
          variant="filled"
          {...rest}
        >
          {children ?? label}
        </Button>
      )}
    </LinkComponent>
  );
};
