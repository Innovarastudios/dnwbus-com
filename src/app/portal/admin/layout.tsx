import { notFound } from 'next/navigation';
import { signOut } from '@/lib/supabase/actions';
import { getSession } from '@/lib/supabase/server';
import { AdminWrapper } from './wrapper';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (session?.jwt.user_role !== 'admin') {
    return notFound();
  }

  return <AdminWrapper logoutAction={signOut}>{children}</AdminWrapper>;
}
