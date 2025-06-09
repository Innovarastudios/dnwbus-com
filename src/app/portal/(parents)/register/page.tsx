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
    .eq('id', user?.id)
    .maybeSingle();

  const { data: addressesData } = await supabase
    .schema('public')
    .from('addresses')
    .select(
      'id, address_text, address_type, latitude, longitude, address_line1, address_line2, city, state, zip, country',
    )
    .eq('user_id', user?.id)
    .eq('address_type', 'primary')
    .maybeSingle();

  const data = {
    ...profileData,
    address: addressesData?.address_text,
    address_components: {
      addressLine1: addressesData?.address_line1,
      addressLine2: addressesData?.address_line2,
      city: addressesData?.city,
      state: addressesData?.state,
      zip: addressesData?.zip,
      country: addressesData?.country,
      latitude: addressesData?.latitude,
      longitude: addressesData?.longitude,
    },
    email: user!.email,
    id: user!.id,
  };

  return <RegistrationForm initialData={data} />;
}
