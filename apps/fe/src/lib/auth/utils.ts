import { redirect } from 'next/navigation';
import { getAuthServiceFactory } from './server';

export async function checkAuth() {
  const authServiceFactory = await getAuthServiceFactory();
  const authService = await authServiceFactory.fromServerContext();
  
  const user = await authService.getUser();
  
  return { user };
}

export async function checkAuthAndRedirect(redirectTo: string = '/login') {
  const { user } = await checkAuth();
  
  if (!user) {
    redirect(redirectTo);
  }
  
  return { user };
}

export async function checkAdmin() {
  const authServiceFactory = await getAuthServiceFactory();
  const authService = await authServiceFactory.fromServerContext();
  
  const isAdmin = await authService.isAdmin();
  
  return isAdmin;
}