'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import vine, { errors } from '@vinejs/vine';
import { createClient } from '@/lib/supabase/server';

const authSchema = vine.object({
  email: vine.string().email(),
  password: vine.string().minLength(8).maxLength(32),
});

const authValidator = vine.compile(authSchema);

export async function signIn(formData: FormData) {
  const supabase = await createClient();

  const data = await authValidator.validate(
    Object.fromEntries(formData.entries()),
  );

  const { error } = await supabase.auth.signInWithPassword(data);

  if (error) {
    redirect('/error');
  }

  revalidatePath('/', 'layout');
  redirect('/');
}

export async function signUp(formData: FormData) {
  const supabase = await createClient();

  let error: unknown;

  try {
    const data = await authValidator.validate(
      Object.fromEntries(formData.entries()),
    );
    const res = await supabase.auth.signUp(data);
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

  revalidatePath('/', 'layout');
  redirect('/');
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
