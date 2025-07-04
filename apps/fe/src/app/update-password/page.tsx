import { Metadata } from 'next';
import { UpdatePasswordForm } from '@/components/UpdatePasswordForm/UpdatePasswordForm';

export const metadata: Metadata = {
  title: 'Update Password - Darchei Noam Ways',
  description: 'Update your account password',
};

export default function UpdatePasswordPage() {
  return <UpdatePasswordForm />;
}
