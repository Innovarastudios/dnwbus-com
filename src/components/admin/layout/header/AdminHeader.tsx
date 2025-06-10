'use client';

import { ReactNode, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import classes from './AdminHeader.module.scss';
import {
  Burger,
  Button,
  // Button,
  Container,
  Divider,
  Drawer,
  Flex,
  Group,
  ScrollArea,
  Text,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { getAuthClient } from '@/lib/auth/client';
import { DnwLogo } from '../../../DnwLogo';

const links = [
  { link: '/portal/admin', label: 'Admin Home' },
  { link: '/portal', label: 'Parent Portal' },
  { link: '/', label: 'Back to site' },
];

function LogoWithTitle() {
  return (
    <Flex
      component={Link}
      href="/portal/admin"
      td="none"
      gap={6}
      align="center"
    >
      <DnwLogo height={20} alt="DNW" />
      <Text ff="heading" c="white" size="xl">
        Admin Portal
      </Text>
    </Flex>
  );
}

export interface AdminHeaderProps {
  onLogout: () => void;
  leftSection?: ReactNode;
}

export const AdminHeader = ({ onLogout }: AdminHeaderProps) => {
  const [drawerOpened, { toggle: toggleDrawer, close: closeDrawer }] =
    useDisclosure(false);

  const router = useRouter();

  const handleLogout = useCallback(async () => {
    const authClient = await getAuthClient();
    try {
      await authClient.signOut();
    } catch (e) {
      // Optionally handle error
    }
    router.push('/logout');
  }, [router]);

  const items = links.map((link) => (
    <Link key={link.label} href={link.link} className={classes.link}>
      {link.label}
    </Link>
  ));

  return (
    <>
      <header className={classes.header}>
        <Container size="md" className={classes.inner}>
          <LogoWithTitle />
          <Group gap={5} visibleFrom="xs">
            {items}
          </Group>
          <Group visibleFrom="xs">
            <Button onClick={handleLogout} className={classes.logoutButton}>
              Log out
            </Button>
          </Group>

          <Burger
            color="white"
            opened={drawerOpened}
            onClick={toggleDrawer}
            hiddenFrom="xs"
            aria-label={drawerOpened ? 'Close navigation' : 'Open navigation'}
            size="sm"
          />
        </Container>
      </header>

      <Drawer
        opened={drawerOpened}
        onClose={closeDrawer}
        size="100%"
        padding="md"
        title={<LogoWithTitle />}
        hiddenFrom="sm"
        position="top"
        classNames={{
          header: classes.drawerHeader,
          body: classes.drawerBody,
          close: classes.drawerClose,
          content: classes.drawerContent,
          inner: classes.drawerInner,
          overlay: classes.drawerOverlay,
          root: classes.drawerRoot,
          title: classes.drawerTitle,
        }}
        zIndex={1000000}
      >
        <ScrollArea h="calc(100vh - 80px" mx="-md">
          <Divider my="sm" />

          {items}

          <Divider my="sm" />

          <Group justify="center" grow pb="xl" px="md">
            <Button onClick={handleLogout} className={classes.logoutButton}>
              Log out
            </Button>
          </Group>
        </ScrollArea>
      </Drawer>
    </>
  );
};
