'use client';

import { createBrowserClient } from '@supabase/ssr';
import { SupabaseClient } from '@supabase/supabase-js';
import { Singleton } from '../client';
import { config } from '../config';

const client = new Singleton<SupabaseClient>();

export function getOrCreateClient(): SupabaseClient {
  return client.currentOrInit(() => {
    return createBrowserClient(config.supabase.url, config.supabase.anonKey);
  });
}
