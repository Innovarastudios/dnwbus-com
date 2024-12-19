'use client';

import { PropsWithChildren } from 'react';
import { Refine } from '@refinedev/core';
import routerProvider from '@refinedev/nextjs-router';
import { dataProvider } from '@refinedev/supabase';
import authProvider from '@/lib/refine/authProvider';
import { supabaseClient } from '@/lib/refine/supabaseClient';

export type AdminWrapperProps = PropsWithChildren;

export const AdminWrapper = ({ children }: AdminWrapperProps) => {
  return (
    <Refine
      dataProvider={dataProvider(supabaseClient)}
      authProvider={authProvider}
      routerProvider={routerProvider}
      resources={[
        {
          name: 'schools',
          list: '/portal/admin/schools',
          create: '/portal/admin/schools/create',
          show: '/portal/admin/schools/show/:id',
        },
      ]}
    >
      {children}
    </Refine>
  );
};
