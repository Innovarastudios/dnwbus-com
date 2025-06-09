import { RegistrationForm } from '@/components/pages/registration/RegistrationForm';
import { getAuthServiceFactory } from '@/lib/auth/server';
import { clientFromServerContext } from '@/lib/supabase/server';

export default async function RegisterPage() {
  const supabase = await clientFromServerContext();
  const authServiceFactory = await getAuthServiceFactory();
  const authService = await authServiceFactory.fromServerContext();
  const user = await authService.getUser();

  const { data: profileData } = await supabase
    .schema('public')
    .from('profiles')
    .select('id, first_name, last_name, prefix, phone_number')
    .eq('id', user?.id);

  const data = {
    ...profileData?.[0],
    email: user!.email,
    id: user!.id,
  };

  return <RegistrationForm initialData={data} />;
}
