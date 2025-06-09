'use client';

import { createBrowserClient } from '@supabase/ssr';
import { SupabaseClient } from '@supabase/supabase-js';
import { config } from '../config';
import { Singleton } from '../client';

const client = new Singleton<SupabaseClient>();

export function getOrCreateClient(): SupabaseClient {
  return client.currentOrInit(() => {
    return createBrowserClient(
      config.supabase.url,
      config.supabase.anonKey,
    );
  });
}
