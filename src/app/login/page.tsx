import { LoginForm } from '@/components/LoginForm/LoginForm';

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ message: string }>;
}) {
  const { message } = await searchParams;
  return <LoginForm message={message} />;
}
