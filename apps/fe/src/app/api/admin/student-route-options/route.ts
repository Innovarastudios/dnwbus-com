import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthServiceFactory } from '@/lib/auth/server';
import { SupabaseRegistrationFormPersistenceService } from '@/lib/registration/infra/supabase';
import { clientFromServerContext } from '@/lib/supabase/server';

// Schema for updating materialized pricing
const updateStudentRouteOptionSchema = z.object({
  studentId: z.number(),
  priceUnits: z.number().optional(),
  priceCurrency: z.string().optional(),
  isDoorToDoorOffered: z.boolean().optional(),
  doorToDoorPricePerFamilyUnits: z.number().nullable().optional(),
  doorToDoorPricePerStudentUnits: z.number().nullable().optional(),
});

// Schema for re-materializing from current route option
const rematerializeSchema = z.object({
  studentId: z.number(),
  action: z.literal('rematerialize'),
});

const requestSchema = z.union([
  updateStudentRouteOptionSchema,
  rematerializeSchema,
]);

export const PUT = async (request: NextRequest) => {
  try {
    const body = await request.json();
    const parsed = requestSchema.parse(body);

    let response!: NextResponse | undefined;

    const supabase = await clientFromServerContext();
    const authServiceFactory = await getAuthServiceFactory();
    const authService = await authServiceFactory.fromRequest(
      request,
      (res) => {
        response = res;
      },
    );
    const user = await authService.getUser();

    if (!user) {
      return new NextResponse('Unauthorized', {
        status: 401,
        headers: response?.headers,
      });
    }

    // Check if user is admin
    const { data: userRoles, error: rolesError } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin');

    if (rolesError || !userRoles || userRoles.length === 0) {
      return new NextResponse('Forbidden: Admin access required', {
        status: 403,
        headers: response?.headers,
      });
    }

    const registrationService = new SupabaseRegistrationFormPersistenceService(
      supabase,
    );

    // Handle re-materialization
    if ('action' in parsed && parsed.action === 'rematerialize') {
      try {
        const result = await registrationService.materializeStudentRouteOption(
          parsed.studentId,
        );
        return NextResponse.json(
          { success: true, data: result },
          { headers: response?.headers },
        );
      } catch (error) {
        console.error('Rematerialize error:', error);
        return new NextResponse(
          `Failed to rematerialize pricing: ${error instanceof Error ? error.message : 'Unknown error'}`,
          { status: 500, headers: response?.headers },
        );
      }
    }

    // Handle direct update - at this point we know it's not a rematerialize action
    try {
      const updateParsed = updateStudentRouteOptionSchema.parse(body);
      const updateData: Record<string, unknown> = {};

      if (updateParsed.priceUnits !== undefined) {
        updateData.priceUnits = updateParsed.priceUnits;
      }
      if (updateParsed.priceCurrency !== undefined) {
        updateData.priceCurrency = updateParsed.priceCurrency;
      }
      if (updateParsed.isDoorToDoorOffered !== undefined) {
        updateData.isDoorToDoorOffered = updateParsed.isDoorToDoorOffered;
      }
      if (updateParsed.doorToDoorPricePerFamilyUnits !== undefined) {
        updateData.doorToDoorPricePerFamilyUnits =
          updateParsed.doorToDoorPricePerFamilyUnits;
      }
      if (updateParsed.doorToDoorPricePerStudentUnits !== undefined) {
        updateData.doorToDoorPricePerStudentUnits =
          updateParsed.doorToDoorPricePerStudentUnits;
      }

      const result = await registrationService.updateStudentRouteOption(
        updateParsed.studentId,
        updateData,
      );

      return NextResponse.json(
        { success: true, data: result },
        { headers: response?.headers },
      );
    } catch (error) {
      console.error('Update error:', error);
      return new NextResponse(
        `Failed to update pricing: ${error instanceof Error ? error.message : 'Unknown error'}`,
        { status: 500, headers: response?.headers },
      );
    }
  } catch (error) {
    console.error('Request error:', error);

    if (error instanceof z.ZodError) {
      return new NextResponse(
        JSON.stringify({
          error: 'Validation error',
          details: error.errors,
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        },
      );
    }

    return new NextResponse('Internal Server Error', { status: 500 });
  }
};
