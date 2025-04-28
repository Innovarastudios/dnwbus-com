import { AuthForm } from '@/components/AuthForm/AuthForm';
import { signIn, signUp } from '@/lib/auth/server/actions';

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ message: string }>;
}) {
  const { message } = await searchParams;
  return (
    <AuthForm
      onSignInAction={signIn}
      onSignUpAction={signUp}
      message={message}
    />
  );
}
