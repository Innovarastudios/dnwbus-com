import { notFound } from 'next/navigation';
import { checkAdmin } from '@/lib/auth/utils';
import { AdminWrapper } from './wrapper';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isAdmin = await checkAdmin();

  if (!isAdmin) {
    return notFound();
  }

  return <AdminWrapper>{children}</AdminWrapper>;
}
