import { AuthClient } from './interface';

export async function getAuthClient(): Promise<AuthClient> {
  const { SupabaseAuthClient } = await import('../supabase/client');
  return new SupabaseAuthClient();
}
