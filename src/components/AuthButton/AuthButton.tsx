'use server';

import Link from 'next/link';
import { getAuthServiceFactory } from '@/lib/auth/server';
import { signOut } from '@/lib/auth/server/actions';

export default async function AuthButton() {
  const authServiceFactory = await getAuthServiceFactory();
  const authService = await authServiceFactory.fromServerContext();
  const user = await authService.getUser();

  return user ? (
    <div className="flex items-center gap-4">
      Hey, {user.email}!
      <form action={signOut}>
        <button className="py-2 px-4 rounded-md no-underline bg-btn-background hover:bg-btn-background-hover">
          Logout
        </button>
      </form>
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
