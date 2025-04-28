'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import vine, { errors } from '@vinejs/vine';
import { getAuthServiceFactory } from './index';

export async function signOut() {
  const authServiceFactory = await getAuthServiceFactory();
  const authService = await authServiceFactory.fromServerContext();
  try {
    await authService.signOut();
  } catch (error) {
    console.error(error);
    redirect('/error');
  }

  revalidatePath('/', 'layout');
  redirect('/');
}

const authSchema = vine.object({
  email: vine.string().email(),
  password: vine.string().minLength(8).maxLength(32),
});

const authValidator = vine.compile(authSchema);

export interface AuthActionState {
  message?: string;
}

export async function signIn(prevState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const data = await authValidator.validate(
    formData instanceof FormData
      ? Object.fromEntries(formData.entries())
      : formData,
  );

  const authServiceFactory = await getAuthServiceFactory();
  const authService = await authServiceFactory.fromServerContext();
  try {
    await authService.signIn(data.email, data.password);
  } catch (err) {
    console.error(err);
    return {
      message: 'Invalid email or password',
    };
  }
  const isAdmin = await authService.isAdmin();

  revalidatePath('/', 'layout');
  redirect(isAdmin ? '/portal/admin' : '/portal');
}

export async function signUp(prevState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  try {
    const data = await authValidator.validate(
      formData instanceof FormData
        ? Object.fromEntries(formData.entries())
        : formData,
    );
    const authServiceFactory = await getAuthServiceFactory();
    const authService = await authServiceFactory.fromServerContext();
    await authService.signUp(data.email, data.password);
  } catch (err) {
    if (err instanceof errors.E_VALIDATION_ERROR) {
      console.log(err.messages);
      return {
        message: err.toString(),
      };
    }

    console.error(err);
    redirect('/error');
  }

  revalidatePath('/', 'layout');
  return {};
}
