import AdminButton from '@/components/AdminButton/AdminButton';
import AuthButton from '@/components/AuthButton/AuthButton';

export default async function Page() {
  return (
    <div>
      <h1>Hello, User!</h1>
      <AuthButton />
      <AdminButton />
    </div>
  );
}
