import { Singleton } from '@/lib/server';
import { AuthServiceFactory } from './interface';

const authServiceFactory = new Singleton<AuthServiceFactory>(
  'authServiceFactory',
);

export async function getAuthServiceFactory(): Promise<AuthServiceFactory> {
  return authServiceFactory.currentOrInit(async () => {
    const { SupabaseAuthServiceFactory } = await import('../supabase/server');
    return new SupabaseAuthServiceFactory();
  });
}
