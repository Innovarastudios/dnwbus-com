import Link from 'next/link';
import { checkAdmin } from '@/lib/auth/utils';

export default async function AdminButton() {
  const isAdmin = await checkAdmin();

  return isAdmin ? (
    <Link
      href="/portal/admin"
      className="py-2 px-3 flex rounded-md no-underline bg-btn-background hover:bg-btn-background-hover"
    >
      Enter Admin Portal
    </Link>
  ) : null;
}
