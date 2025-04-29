import { notFound } from 'next/navigation';
import { getAuthServiceFactory } from '@/lib/auth/server';
import { AdminWrapper } from './wrapper';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authServiceFactory = await getAuthServiceFactory();
  const authService = await authServiceFactory.fromServerContext();
  const isAdmin = await authService.isAdmin();

  if (!isAdmin) {
    return notFound();
  }

  return <AdminWrapper>{children}</AdminWrapper>;
}
