'use client';

import { PropsWithChildren } from 'react';
import { Refine } from '@refinedev/core';
import routerProvider from '@refinedev/nextjs-router';
import { AdminLayout } from '@/components/admin';
import authProvider from '@/lib/refine/authProvider';
import { customDataProvider } from '@/lib/refine/customDataProvider';
import { getOrCreateClient } from '@/lib/supabase/client';

export type AdminWrapperProps = PropsWithChildren;

export const AdminWrapper = ({ children }: AdminWrapperProps) => {
  const supabase = getOrCreateClient();

  return (
    <Refine
      dataProvider={customDataProvider(supabase)}
      authProvider={authProvider}
      routerProvider={routerProvider}
      resources={[
        {
          name: 'registrations_admin_view',
          options: { label: 'Registrations' },
          list: '/portal/admin/registrations',
          show: '/portal/admin/registrations/show/:id',
          edit: '/portal/admin/registrations/edit/:id',
        },
        {
          name: 'school_years',
          options: { label: 'School Years' },
          list: '/portal/admin/school-years',
          create: '/portal/admin/school-years/create',
          edit: '/portal/admin/school-years/edit/:id',
        },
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
        {
          name: 'quickbooks',
          options: { label: 'QuickBooks' },
          list: '/portal/admin/quickbooks',
          meta: {
            canDelete: false,
          },
        },
        {
          name: 'banners',
          list: '/portal/admin/banners',
          create: '/portal/admin/banners/create',
          show: '/portal/admin/banners/show/:id',
          edit: '/portal/admin/banners/edit/:id',
        },
      ]}
    >
      <AdminLayout>{children}</AdminLayout>
    </Refine>
  );
};
