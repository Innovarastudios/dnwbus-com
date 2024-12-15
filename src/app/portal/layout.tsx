import React from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/supabase/server';

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const res = await getSession();

  if (!res?.session?.user) {
    return redirect('/login');
  }

  return <>{children}</>;
}
