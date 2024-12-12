'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import vine from '@vinejs/vine';
import { createClient } from '@/lib/supabase/server';

const authSchema = vine.object({
  email: vine.string().email(),
  password: vine.string().minLength(8).maxLength(32),
});

export async function signIn(formData: FormData) {
  const supabase = await createClient();

  const data = await vine.validate({
    schema: authSchema,
    data: formData,
  });

  const { error } = await supabase.auth.signInWithPassword(data);

  if (error) {
    redirect('/error');
  }

  revalidatePath('/', 'layout');
  redirect('/');
}

export async function signUp(formData: FormData) {
  const supabase = await createClient();

  const data = await vine.validate({
    schema: authSchema,
    data: formData,
  });

  const { error } = await supabase.auth.signUp(data);

  if (error) {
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
