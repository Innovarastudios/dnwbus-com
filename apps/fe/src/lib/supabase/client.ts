'use client';

import { createBrowserClient } from '@supabase/ssr';
import { SupabaseClient } from '@supabase/supabase-js';
import { config } from '../config';

export function getOrCreateClient(): SupabaseClient {
  return createBrowserClient(config.supabase.url, config.supabase.anonKey);
}
