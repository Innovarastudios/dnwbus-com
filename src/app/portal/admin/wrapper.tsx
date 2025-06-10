'use client';

import { PropsWithChildren, useCallback } from 'react';
import { Refine } from '@refinedev/core';
import routerProvider from '@refinedev/nextjs-router';
import { dataProvider } from '@refinedev/supabase';
import { AdminLayout } from '@/components/admin';
import { getAuthClient } from '@/lib/auth/client';
import authProvider from '@/lib/refine/authProvider';
import { getOrCreateClient } from '@/lib/supabase/client';

export type AdminWrapperProps = PropsWithChildren;

export const AdminWrapper = ({ children }: AdminWrapperProps) => {
  const supabase = getOrCreateClient();

  const onLogout = useCallback(async () => {
    const authClient = await getAuthClient();
    await authClient.signOut();
  }, []);

  return (
    <Refine
      dataProvider={dataProvider(supabase)}
      authProvider={authProvider}
      routerProvider={routerProvider}
      resources={[
        {
          name: 'schools',
          list: '/portal/admin/schools',
          create: '/portal/admin/schools/create',
          show: '/portal/admin/schools/show/:id',
          edit: '/portal/admin/schools/edit/:id',
        },
        {
          name: 'stops',
          list: '/portal/admin/stops',
          create: '/portal/admin/stops/create',
          show: '/portal/admin/stops/show/:id',
          edit: '/portal/admin/stops/edit/:id',
        },
        {
          name: 'routes',
          list: '/portal/admin/routes',
          create: '/portal/admin/routes/create',
          show: '/portal/admin/routes/show/:id',
          edit: '/portal/admin/routes/edit/:id',
        },
        {
          name: 'route_options',
          list: '/portal/admin/route_options',
          create: '/portal/admin/route_options/create',
          show: '/portal/admin/route_options/show/:id',
          edit: '/portal/admin/route_options/edit/:id',
        },
        {
          name: 'user_admin_view',
          options: { label: 'Users' },
          list: '/portal/admin/users',
          show: '/portal/admin/users/show/:id',
          edit: '/portal/admin/users/edit/:id',
        },
      ]}
    >
      <AdminLayout onLogout={onLogout}>{children}</AdminLayout>
    </Refine>
  );
};
