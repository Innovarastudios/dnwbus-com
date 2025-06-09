'use server';

import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { SupabaseClient } from '@supabase/supabase-js';
import { Singleton } from '../server';
import { config } from '../config';

const serverClient = new Singleton<SupabaseClient>('supabaseClient');

export async function clientFromServerContext(): Promise<SupabaseClient> {
  return serverClient.currentOrInit(async () => {
    const cookieStore = await cookies();

    return createServerClient(
      config.supabase.url,
      config.supabase.anonKey,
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
  });
}
