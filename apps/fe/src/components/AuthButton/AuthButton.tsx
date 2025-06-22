import Link from 'next/link';
import { checkAuth } from '@/lib/auth/utils';
import { LogoutButton } from './LogoutButton';

export default async function AuthButton() {
  const { user } = await checkAuth();

  return user ? (
    <div className="flex items-center gap-4">
      Hey, {user.email}!
      <LogoutButton />
    </div>
  ) : (
    <Link
      href="/login"
      className="py-2 px-3 flex rounded-md no-underline bg-btn-background hover:bg-btn-background-hover"
    >
      Login
    </Link>
  );
}
