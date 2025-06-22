'use client';

import { useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppHeader, type NavLink } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { useAuthClient } from '@/hooks/useAuthClient';
import type { ReactNode } from 'react';

const links: NavLink[] = [
  { link: '/portal/admin', label: 'Admin Home' },
  { link: '/portal', label: 'Parent Portal' },
  { link: '/', label: 'Back to site' },
];

export interface AdminHeaderProps {
  leftSection?: ReactNode;
}

export const AdminHeader = ({}: AdminHeaderProps) => {
  const router = useRouter();
  const authClient = useAuthClient();

  const handleLogout = useCallback(async () => {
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
      <Button onClick={handleLogout} variant="default">
        Log out
      </Button>
    ),
    unauthenticated: null,
  };

  const mobileAuthButtons = {
    authenticated: (
      <Button onClick={handleLogout} variant="default" fullWidth size="lg">
        Log out
      </Button>
    ),
    unauthenticated: null,
  };

  return (
    <AppHeader
      links={links}
      logoHref="/portal/admin"
      logoText="Admin Portal"
      variant="admin"
      authButtons={authButtons}
      mobileAuthButtons={mobileAuthButtons}
    />
  );
};
