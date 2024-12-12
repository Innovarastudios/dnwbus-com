import { useState } from 'react';
import classes from './SiteHeader.module.scss';
import {
  Box,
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
  { link: '/about', label: 'Features' },
  { link: '/pricing', label: 'Pricing' },
  { link: '/learn', label: 'Learn' },
  { link: '/community', label: 'Community' },
];

function LogoWithTitle() {
  return (
    <Flex gap={4} align="center">
      <DnwLogo height={20} />
      <Text ff="heading" mt={-4} c="white" size="xl">
        Darchei Noam Ways
      </Text>
    </Flex>
  );
}

export function SiteHeader() {
  const [drawerOpened, { toggle: toggleDrawer, close: closeDrawer }] = useDisclosure(false);
  const [active, setActive] = useState(links[0].link);

  const items = links.map((link) => (
    <a
      key={link.label}
      href={link.link}
      className={classes.link}
      data-active={active === link.link || undefined}
      onClick={(event) => {
        event.preventDefault();
        setActive(link.link);
      }}
    >
      {link.label}
    </a>
  ));

  return (
    <Box pb={120}>
      <header className={classes.header}>
        <Container size="md" className={classes.inner}>
          <LogoWithTitle />
          <Group gap={5} visibleFrom="xs">
            {items}
          </Group>

          <Burger
            color="white"
            opened={drawerOpened}
            onClick={toggleDrawer}
            hiddenFrom="xs"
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
            <Button variant="default">Log in</Button>
            <Button>Sign up</Button>
          </Group>
        </ScrollArea>
      </Drawer>
    </Box>
  );
}
