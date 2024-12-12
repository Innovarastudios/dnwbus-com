'use server';

import Link from 'next/link';
import { getSession } from '@/lib/supabase/server';

export default async function AdminButton() {
  const session = await getSession();

  return session?.jwt.user_role === 'admin' ? (
    <Link
      href="/portal/admin"
      className="py-2 px-3 flex rounded-md no-underline bg-btn-background hover:bg-btn-background-hover"
    >
      Enter Admin Portal
    </Link>
  ) : null;
}
