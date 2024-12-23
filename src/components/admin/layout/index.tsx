import React, { PropsWithChildren } from 'react';
import { AppShell, AppShellMain, Burger } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { Footer } from '@/components/Footer/Footer';
import { AdminHeader } from './header';
import { AdminSider } from './sider';

export const AdminLayout: React.FC<
  PropsWithChildren<{
    logoutAction: () => void;
  }>
> = ({ logoutAction, children }) => {
  const [navOpened, { toggle: toggleNav }] = useDisclosure();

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
      <AdminHeader
        onLogoutAction={logoutAction}
        leftSection={
          <Burger
            color="white"
            opened={navOpened}
            onClick={toggleNav}
            hiddenFrom="xs"
            aria-label={
              navOpened ? 'Close admin navigation' : 'Open admin navigation'
            }
            size="sm"
          />
        }
      />
      <AdminSider collapsed={collapsed} />
      <AppShellMain>{children}</AppShellMain>
    </AppShell>
  );
};
