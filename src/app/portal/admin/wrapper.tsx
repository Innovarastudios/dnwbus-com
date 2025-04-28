'use client';

import { PropsWithChildren } from 'react';
import { Refine } from '@refinedev/core';
import routerProvider from '@refinedev/nextjs-router';
import { dataProvider } from '@refinedev/supabase';
import { AdminLayout } from '@/components/admin';
import authProvider from '@/lib/refine/authProvider';
import { getOrCreateClient } from '@/lib/supabase/client';

export type AdminWrapperProps = PropsWithChildren<{
  logoutAction: () => void;
}>;

export const AdminWrapper = ({ children, logoutAction }: AdminWrapperProps) => {
  const supabase = getOrCreateClient();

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
        },
        {
          name: 'stops',
          list: '/portal/admin/stops',
          create: '/portal/admin/stops/create',
          show: '/portal/admin/stops/show/:id',
        },
        {
          name: 'routes',
          list: '/portal/admin/routes',
          create: '/portal/admin/routes/create',
          show: '/portal/admin/routes/show/:id',
        },
        {
          name: 'route_options',
          list: '/portal/admin/route_options',
          create: '/portal/admin/route_options/create',
          show: '/portal/admin/route_options/show/:id',
        },
      ]}
    >
      <AdminLayout logoutAction={logoutAction}>{children}</AdminLayout>
    </Refine>
  );
};
