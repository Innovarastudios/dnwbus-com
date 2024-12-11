'use server';

import { getSession } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function AdminButton() {
  const {jwt: {user_role}} = await getSession();

  return user_role === 'admin' ? (
    <Link
      href="/portal/admin"
      className="py-2 px-3 flex rounded-md no-underline bg-btn-background hover:bg-btn-background-hover"
    >
      Enter Admin Portal
    </Link>
  ) : null;
}