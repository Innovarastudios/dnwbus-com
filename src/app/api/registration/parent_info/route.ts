import { getAuthServiceFactory } from '@/lib/auth/server';
import { clientFromServerContext } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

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
  }),
});

export const POST = async (request: NextRequest) => {
  const body = await request.json();
  const parsed = schema.parse(body);
  console.log(parsed);

  let response!: NextResponse | undefined;

  const supabase = await clientFromServerContext();
  const authServiceFactory = await getAuthServiceFactory();
  const authService = await authServiceFactory.fromRequest(request, (res) => {
    response = res;
  });
  const user = await authService.getUser();

  if (parsed.id && parsed.id !== user!.id) {
    return new NextResponse('Unauthorized', { status: 401, headers: response?.headers });
  }

  if (parsed.email !== user?.email) {
    return new NextResponse('Unauthorized', { status: 401, headers: response?.headers });
  }

  const { error } = await supabase.schema('public').from('profiles').upsert({
    id: user!.id,
    first_name: parsed.first_name,
    last_name: parsed.last_name,
    prefix: parsed.prefix,
    phone_number: parsed.phone_number,
  });

  if (error) {
    return new NextResponse(error.message, { status: 500, headers: response?.headers });
  }

  return new NextResponse('OK', { headers: response?.headers });
};