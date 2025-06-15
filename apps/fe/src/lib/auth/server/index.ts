import { AuthServiceFactory } from './interface';

export async function getAuthServiceFactory(): Promise<AuthServiceFactory> {
  const { SupabaseAuthServiceFactory } = await import('../supabase/server');
  return new SupabaseAuthServiceFactory();
}
