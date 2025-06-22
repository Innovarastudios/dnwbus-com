import React from 'react';
import {
  useRefineContext,
  useResource,
  useRouterType,
  useTranslate,
  useUserFriendlyName,
} from '@refinedev/core';
import { RefinePageHeaderClassNames } from '@refinedev/ui-types';
import { Box, Card, Group, Stack } from '@mantine/core';
import {
  Breadcrumb,
  CreateButton,
  type CreateButtonProps,
} from '@/components/admin';
import type { ListProps } from '../types';

import { DnwTitle } from '@/components/DnwTitle';
export const List: React.FC<ListProps> = (props) => {
  const {
    canCreate,
    children,
    createButtonProps: createButtonPropsFromProps,
    resource: resourceFromProps,
    wrapperProps,
    contentProps,
    headerProps,
    headerButtonProps,
    headerButtons: headerButtonsFromProps,
    breadcrumb: breadcrumbFromProps,
    title,
  } = props;
  const translate = useTranslate();
  const { options: { breadcrumb: globalBreadcrumb } = {} } = useRefineContext();

  const routerType = useRouterType();
  const getUserFriendlyName = useUserFriendlyName();

  const { resource, identifier } = useResource(resourceFromProps);

  const breadcrumb =
    typeof breadcrumbFromProps === 'undefined'
      ? globalBreadcrumb
      : breadcrumbFromProps;

  const createButtonProps: CreateButtonProps | undefined = canCreate
    ? ({
        size: 'sm',
        resource: routerType === 'legacy' ? resource?.route : identifier,
        ...createButtonPropsFromProps,
      } as const)
    : undefined;

  const defaultHeaderButtons = canCreate ? (
    <CreateButton {...createButtonProps} />
  ) : null;

  const breadcrumbComponent =
    typeof breadcrumb !== 'undefined' ? <>{breadcrumb}</> : <Breadcrumb />;

  const headerButtons = headerButtonsFromProps
    ? typeof headerButtonsFromProps === 'function'
      ? headerButtonsFromProps({
          defaultButtons: defaultHeaderButtons,
          createButtonProps,
        })
      : headerButtonsFromProps
    : defaultHeaderButtons;

  return (
    <Card p="md" {...wrapperProps}>
      <Group justify="apart" align="center" {...headerProps}>
        <Stack gap="xs">
          {breadcrumbComponent}
          {title ?? (
            <DnwTitle
              order={3}
              tt="capitalize"
              className={RefinePageHeaderClassNames.Title}
            >
              {translate(
                `${identifier}.titles.list`,
                getUserFriendlyName(
                  resource?.meta?.label ??
                    resource?.options?.label ??
                    resource?.label ??
                    identifier,
                  'plural',
                ),
              )}
            </DnwTitle>
          )}
        </Stack>
        <Group gap="xs" {...headerButtonProps}>
          {headerButtons}
        </Group>
      </Group>
      <Box pt="sm" {...contentProps}>
        {children}
      </Box>
    </Card>
  );
};
