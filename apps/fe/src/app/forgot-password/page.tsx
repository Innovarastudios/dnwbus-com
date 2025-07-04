import { Metadata } from 'next';
import { ForgotPasswordForm } from '@/components/ForgotPasswordForm/ForgotPasswordForm';

export const metadata: Metadata = {
  title: 'Forgot Password - Darchei Noam Ways',
  description: 'Reset your password or login with a magic link',
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
