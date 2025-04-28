import { AuthServiceFactory } from './interface';
import { Singleton } from '../../server';

const authServiceFactory = new Singleton<AuthServiceFactory>('authServiceFactory');

export async function getAuthServiceFactory(): Promise<AuthServiceFactory> {
  return authServiceFactory.currentOrInit(async () => {
    const { SupabaseAuthServiceFactory } = await import('../supabase-auth');
    return new SupabaseAuthServiceFactory();
  });
}
