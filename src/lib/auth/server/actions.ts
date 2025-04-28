'use server';

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthServiceFactory } from "./index";
import { errors } from "@vinejs/vine";
import vine from "@vinejs/vine";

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

export async function signIn(formData: unknown) {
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
    throw new Error('Invalid email or password', { cause: err });
  }
  const isAdmin = await authService.isAdmin();

  revalidatePath('/', 'layout');
  redirect(isAdmin ? '/portal/admin' : '/portal');
}

export async function signUp(formData: unknown) {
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
    } else {
      console.error(err);
    }
    return redirect('/error');
  }

  revalidatePath('/', 'layout');
}