'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Hamburger from 'hamburger-react';
import { push as Menu } from 'react-burger-menu';
import classes from './SiteHeader.module.scss';
import { LoadingOverlay } from '@mantine/core';
import { useAuthClient } from '@/hooks/useAuthClient';
import { DnwLogo } from '../DnwLogo';
import { Button } from '../Button';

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
  const [isNavigating, setIsNavigating] = useState(false);
  const [loadingButton, setLoadingButton] = useState<string | null>(null);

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

  const handleNavigation = (href: string, buttonId: string) => {
    setLoadingButton(buttonId);
    setIsMenuOpen(false);
    
    // Show full screen loader after menu animation completes
    setTimeout(() => {
      setIsNavigating(true);
      router.push(href);
    }, 300);
  };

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
        loading={loadingButton === 'logout'}
        disabled={loadingButton !== null}
      >
        Log out
      </Button>
      <Button 
        variant="filled" 
        fullWidth 
        size="lg"
        onClick={() => handleNavigation('/portal', 'portal')}
        loading={loadingButton === 'portal'}
        disabled={loadingButton !== null}
      >
        Portal
      </Button>
    </>
  ) : (
    <>
      <Button 
        variant="default" 
        fullWidth 
        size="lg"
        mb="md"
        onClick={() => handleNavigation('/login', 'login')}
        loading={loadingButton === 'login'}
        disabled={loadingButton !== null}
      >
        Log in
      </Button>
      <Button 
        variant="filled" 
        fullWidth 
        size="lg"
        onClick={() => handleNavigation('/signup', 'signup')}
        loading={loadingButton === 'signup'}
        disabled={loadingButton !== null}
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
        right
        width={'100vw'}
        customBurgerIcon={false}
        customCrossIcon={false}
        disableAutoFocus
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
      
      <LoadingOverlay
        visible={isNavigating}
        zIndex={2000}
        overlayProps={{ radius: 0, blur: 3 }}
        loaderProps={{ size: 'lg' }}
      />
    </>
  );
}