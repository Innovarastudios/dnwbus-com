import React from 'react';
import { PortalHeader } from '@/components/PortalHeader/PortalHeader';
import { signOut } from '@/lib/supabase/actions';
import { getSession } from '@/lib/supabase/server';

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const res = await getSession();

  const isAdmin = res!.jwt.user_role === 'admin';

  return (
    <>
      <PortalHeader isAdmin={isAdmin} onLogoutAction={signOut} />
      {children}
    </>
  );
}
