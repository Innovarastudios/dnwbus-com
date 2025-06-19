import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthServiceFactory } from '@/lib/auth/server';
import { syncParentProfile } from '@/lib/quickbooks';
import { clientFromServerContext } from '@/lib/supabase/server';
import { withAppRouterHighlight } from '@/lib/utils/highlight';

const schema = z.object({
  id: z.string().optional(),
  email: z.string().email(),
  first_name: z.string(),
  last_name: z.string(),
  prefix: z.string(),
  phone_number: z.string(),
  address: z.string(),
  address_components: z.object({
    addressLine1: z.string(),
    addressLine2: z.string(),
    city: z.string(),
    state: z.string(),
    zip: z.string(),
    country: z.string(),
    latitude: z.number(),
    longitude: z.number(),
  }),
});

export const POST = withAppRouterHighlight(async (request: Request) => {
  const body = await request.json();
  const parsed = schema.parse(body);
  console.log('🚀 ~ POST ~ parsed:', parsed);

  let response!: NextResponse | undefined;

  const supabase = await clientFromServerContext();
  const authServiceFactory = await getAuthServiceFactory();
  const authService = await authServiceFactory.fromRequest(
    request as NextRequest,
    (res) => {
      response = res;
    },
  );
  const user = await authService.getUser();
  console.log('🚀 ~ POST ~ user:', user);

  if (parsed.id && parsed.id !== user!.id) {
    return new NextResponse('Unauthorized', {
      status: 401,
      headers: response?.headers,
    });
  }

  if (parsed.email !== user?.email) {
    return new NextResponse('Unauthorized', {
      status: 401,
      headers: response?.headers,
    });
  }
  try {
    const { error } = await supabase.schema('public').from('profiles').upsert({
      id: user!.id,
      first_name: parsed.first_name,
      last_name: parsed.last_name,
      prefix: parsed.prefix,
      phone_number: parsed.phone_number,
    });

    if (error) {
      console.log('🚀 ~ POST ~ error:', error);
      return new NextResponse(error.message, {
        status: 500,
        headers: response?.headers,
      });
    }

    const { error: addressError } = await supabase
      .schema('public')
      .from('addresses')
      .upsert(
        {
          user_id: user!.id,
          address_text: parsed.address,
          address_line1: parsed.address_components.addressLine1,
          address_line2: parsed.address_components.addressLine2,
          city: parsed.address_components.city,
          state: parsed.address_components.state,
          zip: parsed.address_components.zip,
          country: parsed.address_components.country,
          latitude: parsed.address_components.latitude,
          longitude: parsed.address_components.longitude,
          address_type: 'primary',
        },
        {
          onConflict: 'user_id, address_type',
        },
      );

    if (addressError) {
      console.log('🚀 ~ POST ~ addressError:', addressError);
      return new NextResponse(addressError.message, {
        status: 500,
        headers: response?.headers,
      });
    }

    await syncParentProfile(supabase, {
      userId: user!.id,
      email: parsed.email,
      firstName: parsed.first_name,
      lastName: parsed.last_name,
      phoneNumber: parsed.phone_number,
      address: {
        line1: parsed.address_components.addressLine1,
        line2: parsed.address_components.addressLine2,
        city: parsed.address_components.city,
        state: parsed.address_components.state,
        postalCode: parsed.address_components.zip,
        country: parsed.address_components.country,
      },
    });

    return new NextResponse('OK', { headers: response?.headers });
  } catch (error) {
    console.log('🚀 ~ POST ~ error:', error);
    return new NextResponse('Internal Server Error', {
      status: 500,
      headers: response?.headers,
    });
  }
});
