import React from 'react';
import { PortalHeader } from '@/components/PortalHeader/PortalHeader';
import { getAuthServiceFactory } from '@/lib/auth/server';
import { signOut } from '@/lib/auth/server/actions';

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authServiceFactory = await getAuthServiceFactory();
  const authService = await authServiceFactory.fromServerContext();
  const isAdmin = await authService.isAdmin();

  return (
    <>
      <PortalHeader isAdmin={isAdmin} onLogoutAction={signOut} />
      {children}
    </>
  );
}
