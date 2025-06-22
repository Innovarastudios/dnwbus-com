import React, { PropsWithChildren } from 'react';
import { AppShell, AppShellMain } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { AdminHeader } from './header';
import { AdminSider } from './sider';

export const AdminLayout: React.FC<PropsWithChildren> = ({ children }) => {
  const [navOpened] = useDisclosure();

  const collapsed = !navOpened;

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{
        width: 300,
        breakpoint: 'sm',
        collapsed: { mobile: collapsed },
      }}
      padding="md"
    >
      <AdminHeader />
      <AdminSider collapsed={collapsed} />
      <AppShellMain>{children}</AppShellMain>
    </AppShell>
  );
};
