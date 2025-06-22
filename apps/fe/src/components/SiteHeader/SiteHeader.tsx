'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Spin as Hamburger } from 'hamburger-react';
import { slide as Menu } from 'react-burger-menu';
import classes from './SiteHeader.module.scss';
import { Button } from '@mantine/core';
import { useAuthClient } from '@/hooks/useAuthClient';
import { DnwLogo } from '../DnwLogo';

const links = [
  { link: '/', label: 'Home' },
  { link: '/under-construction', label: 'Make a Payment' },
  { link: '/under-construction', label: 'Charters' },
  { link: '/under-construction', label: 'Policies' },
  { link: '/under-construction', label: 'Contact' },
];

export function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserAuthenticated, setIsUserAuthenticated] = useState(false);

  const router = useRouter();
  const authClient = useAuthClient();

  // Logout handler
  const handleLogout = async () => {
    if (authClient) {
      try {
        await authClient.signOut();
      } catch {
        // Optionally handle error
      }
    }
    router.push('/logout');
  };

  useEffect(() => {
    if (!authClient) {
      return;
    }

    authClient.isUserAuthenticated().then((isAuthenticated) => {
      setIsUserAuthenticated(isAuthenticated);
    });
  }, [authClient]);

  const closeMenu = () => setIsMenuOpen(false);

  const authButtons = isUserAuthenticated ? (
    <>
      <Button variant="default" onClick={handleLogout} className={classes.authButton}>
        Log out
      </Button>
      <Button component={Link} href="/portal" variant="filled" className={classes.authButton}>
        Portal
      </Button>
    </>
  ) : (
    <>
      <Button variant="default" component={Link} href="/login" className={classes.authButton}>
        Log in
      </Button>
      <Button component={Link} href="/signup" variant="filled" className={classes.authButton}>
        Sign up
      </Button>
    </>
  );

  const mobileAuthButtons = isUserAuthenticated ? (
    <>
      <Button 
        variant="default" 
        onClick={() => { handleLogout(); closeMenu(); }} 
        fullWidth 
        size="lg"
        mb="md"
      >
        Log out
      </Button>
      <Button 
        component={Link} 
        href="/portal" 
        variant="filled" 
        fullWidth 
        size="lg"
        onClick={closeMenu}
      >
        Portal
      </Button>
    </>
  ) : (
    <>
      <Button 
        variant="default" 
        component={Link} 
        href="/login" 
        fullWidth 
        size="lg"
        mb="md"
        onClick={closeMenu}
      >
        Log in
      </Button>
      <Button 
        component={Link} 
        href="/signup" 
        variant="filled" 
        fullWidth 
        size="lg"
        onClick={closeMenu}
      >
        Sign up
      </Button>
    </>
  );

  return (
    <>
      <header className={classes.header}>
        <div className={classes.container}>
          <Link href="/" className={classes.logo}>
            <div className={classes.logoImage}>
              <DnwLogo height={999} />
            </div>
            <span className={classes.logoText}>Darchei Noam Ways</span>
          </Link>

          <nav className={classes.desktopNav}>
            {links.map((link) => (
              <Link key={link.label} href={link.link} className={classes.navLink}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className={classes.desktopAuth}>
            {authButtons}
          </div>

          <div className={classes.mobileMenuButton}>
            <Hamburger
              toggled={isMenuOpen}
              toggle={setIsMenuOpen}
              size={24}
              color="#fff"
              label="Toggle menu"
            />
          </div>
        </div>
      </header>

      <Menu
        isOpen={isMenuOpen}
        onStateChange={(state) => setIsMenuOpen(state.isOpen)}
        className={classes.burgerMenu}
        width={'100%'}
        customBurgerIcon={false}
        customCrossIcon={false}
        disableAutoFocus
        pageWrapId="__next"
        outerContainerId="__next"
      >
        <div className={classes.mobileMenuContent}>
          <div className={classes.mobileMenuHeader}>
            <Link href="/" className={classes.mobileLogo} onClick={closeMenu}>
              <div className={classes.mobileLogoImage}>
                <DnwLogo height={999} />
              </div>
              <span className={classes.mobileLogoText}>Darchei Noam Ways</span>
            </Link>
            <div className={classes.mobileCloseButton}>
              <Hamburger
                toggled={isMenuOpen}
                toggle={setIsMenuOpen}
                size={24}
                color="#444342"
                label="Close menu"
              />
            </div>
          </div>

          <nav className={classes.mobileNav}>
            {links.map((link) => (
              <Link
                key={link.label}
                href={link.link}
                className={classes.mobileNavLink}
                onClick={closeMenu}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className={classes.mobileAuth}>
            {mobileAuthButtons}
          </div>
        </div>
      </Menu>
    </>
  );
}