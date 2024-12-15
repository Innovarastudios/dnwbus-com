import { AuthForm } from '@/components/AuthForm/AuthForm';
import { signIn, signUp } from '@/lib/supabase/actions';

export default async function Login({}: {
  searchParams: Promise<{ message: string }>;
}) {
  return <AuthForm onSignInAction={signIn} onSignUpAction={signUp} />;
}
