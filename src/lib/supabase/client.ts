'use client';

import { createBrowserClient } from '@supabase/ssr';
import { SupabaseClient } from '@supabase/supabase-js';
import { Singleton } from '../client';

const client = new Singleton<SupabaseClient>();

export function getOrCreateClient(): SupabaseClient {
  return client.currentOrInit(() => {
    return createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );
  });
}
