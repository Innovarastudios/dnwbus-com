'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import classes from './SiteHeader.module.scss';
import {
  Burger,
  Button,
  Container,
  Divider,
  Drawer,
  Flex,
  Group,
  ScrollArea,
  Text,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { useAuthClient } from '@/hooks/useAuthClient';
import { DnwLogo } from '../DnwLogo';

const links = [
  { link: '/', label: 'Home' },
  { link: '/under-construction', label: 'Make a Payment' },
  { link: '/under-construction', label: 'Charters' },
  { link: '/under-construction', label: 'Policies' },
  { link: '/under-construction', label: 'Contact' },
];

function LogoWithTitle() {
  return (
    <Flex component={Link} href="/" td="none" gap={6} align="center">
      <DnwLogo height={20} />
      <Text ff="heading" c="white" size="xl">
        Darchei Noam Ways
      </Text>
    </Flex>
  );
}

export function SiteHeader() {
  const [drawerOpened, { toggle: toggleDrawer, close: closeDrawer }] =
    useDisclosure(false);

  const [isUserAuthenticated, setIsUserAuthenticated] = useState(false);

  const router = useRouter();
  const authClient = useAuthClient();

  // Logout handler
  const handleLogout = async () => {
    if (authClient) {
      try {
        await authClient.signOut(); // client-side sign out
      } catch (e) {
        // Optionally handle error
      }
    }
    router.push('/logout'); // server-side sign out and redirect
  };

  const items = links.map((link) => (
    <Link key={link.label} href={link.link} className={classes.link}>
      {link.label}
    </Link>
  ));

  useEffect(() => {
    if (!authClient) {
      return;
    }

    authClient.isUserAuthenticated().then((isAuthenticated) => {
      setIsUserAuthenticated(isAuthenticated);
    });
  }, [authClient]);

  const authItems = isUserAuthenticated ? (
    <>
      <Button variant="default" onClick={handleLogout}>
        Log out
      </Button>
      <Button component={Link} href="/portal" variant="filled">
        Portal
      </Button>
    </>
  ) : (
    <>
      <Button variant="default" component={Link} href="/login">
        Log in
      </Button>
      <Button component={Link} href="/signup" variant="filled">
        Sign up
      </Button>
    </>
  );

  return (
    <>
      <header className={classes.header}>
        <Container size="md" className={classes.inner}>
          <LogoWithTitle />
          <Group gap={5} visibleFrom="sm">
            {items}
          </Group>

          <Group visibleFrom="sm">{authItems}</Group>

          <Burger
            color="white"
            opened={drawerOpened}
            onClick={toggleDrawer}
            hiddenFrom="sm"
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
            {authItems}
          </Group>
        </ScrollArea>
      </Drawer>
    </>
  );
}
