import React from 'react';
import { redirect } from 'next/navigation';
import { checkAuth } from '@/lib/auth/utils';

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated } = await checkAuth();

  if (!isAuthenticated) {
    return redirect('/login');
  }

  return <>{children}</>;
}
