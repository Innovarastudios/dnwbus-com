'use client';

import { useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppHeader, type NavLink } from '../AppHeader';
import { Button } from '../Button';
import { useAuthClient } from '@/hooks/useAuthClient';

const links: NavLink[] = [
  { link: '/portal', label: 'Portal Home' },
  { link: '/portal/register', label: 'Register' },
  { link: '/', label: 'Back to site' },
];

export interface PortalHeaderProps {
  isAdmin?: boolean;
}

export const PortalHeader = ({ isAdmin }: PortalHeaderProps) => {
  const router = useRouter();
  const authClient = useAuthClient();

  const onLogout = useCallback(async () => {
    if (authClient) {
      try {
        await authClient.signOut();
      } catch {
        // Optionally handle error
      }
    }
    router.push('/logout');
  }, [authClient, router]);

  const authButtons = {
    authenticated: (
      <>
        {isAdmin && (
          <Button component={Link} href="/portal/admin" variant="default">
            Admin Portal
          </Button>
        )}
        <Button onClick={onLogout} variant="default">
          Log out
        </Button>
      </>
    ),
    unauthenticated: null,
  };

  const mobileAuthButtons = {
    authenticated: (
      <>
        {isAdmin && (
          <Button
            component={Link}
            href="/portal/admin"
            variant="filled"
            fullWidth
            size="lg"
            mb="md"
          >
            Admin Portal
          </Button>
        )}
        <Button
          onClick={onLogout}
          variant="default"
          fullWidth
          size="lg"
        >
          Log out
        </Button>
      </>
    ),
    unauthenticated: null,
  };

  return (
    <AppHeader
      links={links}
      logoHref="/portal"
      logoText="Parent Portal"
      variant="portal"
      authButtons={authButtons}
      mobileAuthButtons={mobileAuthButtons}
    />
  );
};
