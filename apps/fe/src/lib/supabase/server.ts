import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { config } from '../config';

export async function clientFromServerContext() {
  const cookieStore = await cookies();

  // Create a minimal cookie handler to avoid serialization issues
  const cookieHandler = {
    getAll() {
      return cookieStore.getAll();
    },
    setAll(
      cookiesToSet: Array<{
        name: string;
        value: string;
        options?: Record<string, unknown>;
      }>,
    ) {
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
  };

  return createServerClient(config.supabase.url, config.supabase.anonKey, {
    cookies: cookieHandler,
  });
}
