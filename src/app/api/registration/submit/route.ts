import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthServiceFactory } from '@/lib/auth/server';
import { SupabaseRegistrationFormPersistenceService } from '@/lib/registration/infra/supabase';
import { RegistrationFormRepository } from '@/lib/registration/registration';
import { clientFromServerContext } from '@/lib/supabase/server';
import { withAppRouterHighlight } from '@/lib/utils/highlight';

const schema = z.object({
  id: z.number(),
  billing_address: z.string().optional(),
  billing_address_components: z
    .object({
      addressLine1: z.string(),
      addressLine2: z.string(),
      city: z.string(),
      state: z.string(),
      zip: z.string(),
      country: z.string(),
      latitude: z.number(),
      longitude: z.number(),
    })
    .optional()
    .nullable(),
  use_parent_address: z.boolean(),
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

  const registrationFormPersistenceService =
    new SupabaseRegistrationFormPersistenceService(supabase);
  const registrationFormRepository = new RegistrationFormRepository(
    registrationFormPersistenceService,
  );

  const registrationForm =
    await registrationFormRepository.getRegistrationFormById(parsed.id);

  if (!registrationForm) {
    return new NextResponse('Registration form not found', {
      status: 404,
      headers: response?.headers,
    });
  }

  if (registrationForm.userId !== user!.id) {
    return new NextResponse('Unauthorized', {
      status: 401,
      headers: response?.headers,
    });
  }

  // TODO: set parent billing address for form

  await registrationForm.submit();

  return new NextResponse('OK', { headers: response?.headers });
});
