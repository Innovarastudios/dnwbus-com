import { redirect } from 'next/navigation';

export default function RegisterPage() {
  // Redirect to the first step of the new step-based registration
  redirect('/portal/register/parent-info');
}
