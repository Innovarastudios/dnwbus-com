import React from 'react';
import { TbCheck, TbX } from 'react-icons/tb';
import { Tooltip } from '@mantine/core';
import type { BooleanFieldProps } from '../types';

/**
 * This field is used to display boolean values. It uses the {@link https://mantine.dev/core/tooltip `<Tooltip>`} values from Mantine.
 *
 * @see {@link https://refine.dev/docs/api-reference/mantine/components/fields/boolean} for more details.
 */
export const BooleanField: React.FC<BooleanFieldProps> = ({
  value,
  valueLabelTrue = 'true',
  valueLabelFalse = 'false',
  trueIcon,
  falseIcon,
  svgIconProps,
  ...rest
}) => {
  return (
    <Tooltip label={value ? valueLabelTrue : valueLabelFalse} {...rest}>
      <span>
        {value
          ? (trueIcon ?? <TbCheck size={18} {...svgIconProps} />)
          : (falseIcon ?? <TbX size={18} {...svgIconProps} />)}
      </span>
    </Tooltip>
  );
};
