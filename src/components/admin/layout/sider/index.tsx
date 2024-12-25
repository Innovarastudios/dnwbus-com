/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { type CSSProperties } from 'react';
import Link from 'next/link';
import classes from './AdminSider.module.scss';
import { CanAccess, useMenu, type ITreeMenu } from '@refinedev/core';
import { TbList } from 'react-icons/tb';
import { AppShell, NavLink, Tooltip, TooltipProps } from '@mantine/core';
import type { AdminSiderProps } from '../types';

const defaultNavIcon = <TbList size={20} />;

export const AdminSider: React.FC<AdminSiderProps> = ({
  meta,
  activeItemDisabled = false,
  collapsed = false,
}) => {
  const { defaultOpenKeys, menuItems, selectedKey } = useMenu({ meta });

  const commonTooltipProps: Partial<TooltipProps> = {
    disabled: !collapsed,
    position: 'right',
    withinPortal: true,
    withArrow: true,
    arrowSize: 8,
    arrowOffset: 12,
    offset: 4,
  };

  const renderTreeView = (tree: ITreeMenu[], selectedKey?: string) => {
    return tree.map((item) => {
      const { label, route, icon, name, children } = item;

      const isSelected = item.key === selectedKey;
      const isParent = children.length > 0;

      const additionalLinkProps = isParent
        ? {}
        : { component: Link as any, href: route };

      const disablePointerStyle: CSSProperties =
        activeItemDisabled && isSelected ? { pointerEvents: 'none' } : {};

      return (
        <CanAccess
          key={item.key}
          resource={name}
          action="list"
          params={{
            resource: item,
          }}
        >
          <Tooltip label={label} {...commonTooltipProps}>
            <NavLink
              key={item.key}
              label={label}
              leftSection={icon ?? defaultNavIcon}
              active={isSelected}
              childrenOffset={collapsed ? 0 : 12}
              defaultOpened={defaultOpenKeys.includes(item.key || '')}
              pl={collapsed ? '12px' : '18px'}
              classNames={{
                root: classes.NavLink,
                body: classes.NavLinkBody,
                label: classes.NavLinkLabel,
              }}
              style={disablePointerStyle}
              {...additionalLinkProps}
            >
              {isParent && renderTreeView(children, selectedKey)}
            </NavLink>
          </Tooltip>
        </CanAccess>
      );
    });
  };

  const items = renderTreeView(menuItems, selectedKey);

  return (
    <AppShell.Navbar p="md" className={classes.AdminSider}>
      {items}
    </AppShell.Navbar>
  );
};
