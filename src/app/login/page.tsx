import { AuthForm } from '@/components/AuthForm/AuthForm';

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ message: string }>;
}) {
  const { message } = await searchParams;
  return <AuthForm message={message} />;
}
