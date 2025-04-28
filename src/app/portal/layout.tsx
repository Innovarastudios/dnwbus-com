import React from 'react';
import { redirect } from 'next/navigation';
import { getAuthServiceFactory } from '@/lib/auth/server';

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authServiceFactory = await getAuthServiceFactory();
  const authService = await authServiceFactory.fromServerContext();
  const isUserAuthenticated = await authService.isUserAuthenticated();

  if (!isUserAuthenticated) {
    return redirect('/login');
  }

  return <>{children}</>;
}
