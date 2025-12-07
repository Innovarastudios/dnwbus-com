import React from 'react';
import { useLink, useRefineOptions } from '@refinedev/core';
import { Center, Text } from '@mantine/core';
import type { RefineLayoutThemedTitleProps } from '../types';

export const AdminTitle: React.FC<RefineLayoutThemedTitleProps> = ({
  collapsed,
  icon: iconFromProps,
  text: textFromProps,
  wrapperStyles = {},
}) => {
  const { title: { icon: defaultIcon, text: defaultText } = {} } =
    useRefineOptions();
  const icon =
    typeof iconFromProps === 'undefined' ? defaultIcon : iconFromProps;
  const text =
    typeof textFromProps === 'undefined' ? defaultText : textFromProps;
  const LinkComponent = useLink();

  return (
    // eslint-disable-next-line react-hooks/static-components
    <LinkComponent to="/" style={{ all: 'unset' }}>
      <Center
        style={{
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start',
          gap: '8px',
          ...wrapperStyles,
        }}
      >
        <Text lh={0} fz="inherit" c="brand.6">
          {icon}
        </Text>
        {!collapsed && (
          <Text fz="inherit" c="black">
            {text}
          </Text>
        )}
      </Center>
    </LinkComponent>
  );
};
