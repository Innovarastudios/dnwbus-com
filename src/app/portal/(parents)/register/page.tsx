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

  const { data: schoolsData = [] } = await supabase
    .schema('public')
    .from('schools')
    .select('id, name, code');

  const { data: routeOptionsData = [] } = await supabase
    .schema('public')
    .from('route_options')
    .select('id, name, price_units, price_currency');

  const { data: routeOptionsBySchoolData = [] } = await supabase
    .schema('public')
    .from('school_route_options')
    .select('id, school_id, route_option_id');

  const routeOptionsById = routeOptionsData!.reduce(
    (acc, curr) => {
      acc[curr.id] = curr;
      return acc;
    },
    {} as Record<
      string,
      {
        id: string;
        name: string;
        price_units: number;
        price_currency: string;
      }
    >,
  );

  const routeOptionsBySchool = routeOptionsBySchoolData!.reduce(
    (acc, curr) => {
      if (!acc[curr.school_id]) {
        acc[curr.school_id] = [];
      }
      acc[curr.school_id].push(routeOptionsById[curr.route_option_id]);
      return acc;
    },
    {} as Record<
      string,
      {
        id: string;
        name: string;
        price_units: number;
        price_currency: string;
      }[]
    >,
  );

  return (
    <RegistrationForm
      initialData={data}
      schools={
        schoolsData as {
          id: string;
          name: string;
          code: string;
        }[]
      }
      routeOptionsBySchool={routeOptionsBySchool}
    />
  );
}
