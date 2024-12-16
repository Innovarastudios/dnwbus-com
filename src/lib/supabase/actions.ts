'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { env } from 'node:process';
import { AuthResponse, AuthTokenResponsePassword } from '@supabase/supabase-js';
import vine, { errors } from '@vinejs/vine';
import { createClient, getSession } from '@/lib/supabase/server';

const authSchema = vine.object({
  email: vine.string().email(),
  password: vine.string().minLength(8).maxLength(32),
});

const authValidator = vine.compile(authSchema);

export async function signIn(formData: unknown) {
  const supabase = await createClient();

  let error: unknown;
  let res!: AuthTokenResponsePassword;

  try {
    const data = await authValidator.validate(
      formData instanceof FormData
        ? Object.fromEntries(formData.entries())
        : formData,
    );

    res = await supabase.auth.signInWithPassword(data);
    error = res.error;
  } catch (err) {
    if (err instanceof errors.E_VALIDATION_ERROR) {
      error = err.messages;
    }
  }

  if (error) {
    console.error(error);
    redirect('/error');
  }

  const session = await getSession();

  revalidatePath('/', 'layout');
  redirect(session!.jwt.user_role === 'admin' ? '/portal/admin' : '/portal');
}

export async function signUp(formData: unknown) {
  const supabase = await createClient();

  let error: unknown;
  let res!: AuthResponse;

  try {
    const data = await authValidator.validate(
      formData instanceof FormData
        ? Object.fromEntries(formData.entries())
        : formData,
    );
    res = await supabase.auth.signUp({
      ...data,
      options: {
        emailRedirectTo: `${env.NEXT_PUBLIC_URL}/auth/callback`,
      },
    });
    error = res.error;
  } catch (err) {
    if (err instanceof errors.E_VALIDATION_ERROR) {
      error = err.messages;
    }
  }

  if (error) {
    console.error(error);
    return redirect('/error');
  }

  revalidatePath('/', 'layout');
  redirect('/portal');
}

export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    redirect('/error');
  }

  revalidatePath('/', 'layout');
  redirect('/');
}
