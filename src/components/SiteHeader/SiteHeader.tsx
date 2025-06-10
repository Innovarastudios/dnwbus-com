'use client';

import Link from 'next/link';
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
    <Flex component={Link} href="/" td="none" gap={4} align="center">
      <DnwLogo height={20} />
      <Text ff="heading" mt={-4} c="white" size="xl">
        Darchei Noam Ways
      </Text>
    </Flex>
  );
}

export function SiteHeader() {
  const [drawerOpened, { toggle: toggleDrawer, close: closeDrawer }] =
    useDisclosure(false);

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
          <Group gap={5} visibleFrom="sm">
            {items}
          </Group>

          <Group visibleFrom="sm">
            <Button variant="default" component={Link} href="/login">
              Log in
            </Button>
            <Button component={Link} href="/signup" variant="filled">
              Sign up
            </Button>
          </Group>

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
            <Button variant="default" component={Link} href="/login">
              Log in
            </Button>
            <Button component={Link} href="/signup" variant="filled">
              Sign up
            </Button>
          </Group>
        </ScrollArea>
      </Drawer>
    </>
  );
}
