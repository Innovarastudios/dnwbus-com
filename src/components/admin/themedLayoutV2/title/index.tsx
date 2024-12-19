import React from 'react';
import {
  useLink,
  useRefineOptions,
  useRouterContext,
  useRouterType,
} from '@refinedev/core';
import { Center, Text } from '@mantine/core';
import type { RefineLayoutThemedTitleProps } from '../types';

export const ThemedTitleV2: React.FC<RefineLayoutThemedTitleProps> = ({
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
  const routerType = useRouterType();
  const Link = useLink();
  const { Link: LegacyLink } = useRouterContext();

  const ActiveLink = routerType === 'legacy' ? LegacyLink : Link;

  return (
    <ActiveLink to="/" style={{ all: 'unset' }}>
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
    </ActiveLink>
  );
};
