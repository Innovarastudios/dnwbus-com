import { redirect } from 'next/navigation';
import { getAuthServiceFactory } from '@/lib/auth/server';

export default async function LogoutPage() {
  try {
    const authServiceFactory = await getAuthServiceFactory();
    const authService = await authServiceFactory.fromServerContext();
    await authService.signOut();
  } catch (e) {
    // Ignore session missing errors
  }
  return redirect('/');
}
