import Link from 'next/link';
import { signOut } from '@/lib/supabase/actions';
import { getSession } from '@/lib/supabase/server';

export default async function AuthButton() {
  const session = await getSession();

  const user = session?.session?.user;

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
