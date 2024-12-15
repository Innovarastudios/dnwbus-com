import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { jwtDecode, JwtPayload } from 'jwt-decode';

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    },
  );
}

export type SupabaseClient = Awaited<ReturnType<typeof createClient>>;
export type Session = Awaited<
  ReturnType<SupabaseClient['auth']['getSession']>
>['data']['session'];

export async function getSession(): Promise<{
  session: Session;
  jwt: JwtPayload & {
    user_role?: 'admin';
  };
} | null> {
  const supabase = await createClient();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return null;
  }

  const jwt = jwtDecode(session.access_token);

  return { session, jwt };
}
