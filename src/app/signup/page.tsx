import { SignupForm } from '@/components/SignupForm/SignupForm';

export default async function Signup({
  searchParams,
}: {
  searchParams: Promise<{ message: string }>;
}) {
  const { message } = await searchParams;
  return <SignupForm message={message} />;
}
