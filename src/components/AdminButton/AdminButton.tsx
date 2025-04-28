'use server';

import Link from 'next/link';
import { getAuthServiceFactory } from '@/lib/auth/server';

export default async function AdminButton() {
  const authServiceFactory = await getAuthServiceFactory();
  const authService = await authServiceFactory.fromServerContext();
  const isAdmin = await authService.isAdmin();

  return isAdmin ? (
    <Link
      href="/portal/admin"
      className="py-2 px-3 flex rounded-md no-underline bg-btn-background hover:bg-btn-background-hover"
    >
      Enter Admin Portal
    </Link>
  ) : null;
}
