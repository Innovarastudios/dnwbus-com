import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthServiceFactory } from '@/lib/auth/server';
import { syncParentProfile } from '@/lib/quickbooks';
import { StudentGrade } from '@/lib/registration/interfaces';
import { clientFromServerContext } from '@/lib/supabase/server';

// Define the schema for the entire registration form state
const registrationSyncSchema = z.object({
  // Parent info
  parentInfo: z.object({
    prefix: z.string().optional(),
    first_name: z.string(),
    last_name: z.string(),
    email: z.string().email(),
    phone_number: z.string(),
    address: z.string(),
    address_components: z
      .object({
        addressLine1: z.string().optional().nullable(),
        addressLine2: z.string().optional().nullable(),
        city: z.string().optional().nullable(),
        state: z.string().optional().nullable(),
        zip: z.string().optional().nullable(),
        country: z.string().optional().nullable(),
        latitude: z.number().optional().nullable(),
        longitude: z.number().optional().nullable(),
      })
      .nullable(),
  }),

  // Students info
  students: z.array(
    z.object({
      name: z.string(),
      age: z.number().optional(),
      grade: z.nativeEnum(StudentGrade).optional(),
      school_id: z.number().optional(),
      route_option_id: z.number().optional(),
      door_to_door_selected: z.boolean().optional(),
      door_to_door_pickup_address: z.string().optional(),
      preferred_stops: z.record(z.number()).optional(),
    }),
  ),

  // Door to door settings
  doorToDoorSettings: z.record(z.boolean()).optional(),

  // Terms agreements
  hasAgreedToTerms: z.boolean().optional(),
  hasAcknowledgedPaymentPolicy: z.boolean().optional(),

  // Registration form metadata
  schoolYear: z.number().default(2025),
});

export const POST = async (request: Request) => {
  try {
    const body = await request.json();
    const parsed = registrationSyncSchema.parse(body);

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

    if (!user) {
      return new NextResponse('Unauthorized', {
        status: 401,
        headers: response?.headers,
      });
    }

    // Verify email matches
    if (parsed.parentInfo.email !== user.email) {
      return new NextResponse('Email mismatch', {
        status: 401,
        headers: response?.headers,
      });
    }

    // Start a transaction-like approach
    const userId = user.id;

    // 1. Update parent profile
    const { error: profileError } = await supabase
      .schema('public')
      .from('profiles')
      .upsert({
        id: userId,
        first_name: parsed.parentInfo.first_name,
        last_name: parsed.parentInfo.last_name,
        prefix: parsed.parentInfo.prefix || null, // Convert empty string to null
        phone_number: parsed.parentInfo.phone_number,
      });

    if (profileError) {
      console.error('Profile update error:', profileError);
      return new NextResponse(profileError.message, {
        status: 500,
        headers: response?.headers,
      });
    }

    // 2. Update address if provided
    if (parsed.parentInfo.address_components) {
      const { error: addressError } = await supabase
        .schema('public')
        .from('addresses')
        .upsert(
          {
            user_id: userId,
            address_text: parsed.parentInfo.address,
            address_line1: parsed.parentInfo.address_components.addressLine1,
            address_line2: parsed.parentInfo.address_components.addressLine2,
            city: parsed.parentInfo.address_components.city,
            state: parsed.parentInfo.address_components.state,
            zip: parsed.parentInfo.address_components.zip,
            country: parsed.parentInfo.address_components.country,
            latitude: parsed.parentInfo.address_components.latitude,
            longitude: parsed.parentInfo.address_components.longitude,
            address_type: 'primary',
          },
          {
            onConflict: 'user_id, address_type',
          },
        );

      if (addressError) {
        console.error('Address update error:', addressError);
        return new NextResponse(addressError.message, {
          status: 500,
          headers: response?.headers,
        });
      }
    }

    // 3. Create or get registration form
    let registrationFormId: number;

    // Check if registration form exists
    const { data: existingForm, error: formCheckError } = await supabase
      .schema('public')
      .from('registration_forms')
      .select('id')
      .eq('user_id', userId)
      .eq('school_year', parsed.schoolYear)
      .single();

    if (formCheckError && formCheckError.code !== 'PGRST116') {
      // PGRST116 = no rows returned
      console.error('Form check error:', formCheckError);
      return new NextResponse(formCheckError.message, {
        status: 500,
        headers: response?.headers,
      });
    }

    if (existingForm) {
      registrationFormId = existingForm.id;
    } else {
      // Create new registration form
      const { data: newForm, error: formCreateError } = await supabase
        .schema('public')
        .from('registration_forms')
        .insert({
          user_id: userId,
          school_year: parsed.schoolYear,
        })
        .select('id')
        .single();

      if (formCreateError || !newForm) {
        console.error('Form creation error:', formCreateError);
        return new NextResponse(
          formCreateError?.message || 'Failed to create form',
          {
            status: 500,
            headers: response?.headers,
          },
        );
      }

      registrationFormId = newForm.id;
    }

    // 3.5. Update acceptance timestamps on the registration form
    // First, get the current registration form to check existing timestamps
    const { data: currentForm, error: fetchError } = await supabase
      .schema('public')
      .from('registration_forms')
      .select('terms_accepted_at, payment_policy_accepted_at')
      .eq('id', registrationFormId)
      .single();

    if (fetchError) {
      console.error('Error fetching registration form:', fetchError);
      return new NextResponse(fetchError.message, {
        status: 500,
        headers: response?.headers,
      });
    }

    const acceptanceUpdates: {
      terms_accepted_at?: string;
      payment_policy_accepted_at?: string;
    } = {};

    // Only set terms acceptance timestamp if transitioning from not accepted to accepted
    if (parsed.hasAgreedToTerms && !currentForm.terms_accepted_at) {
      acceptanceUpdates.terms_accepted_at = new Date().toISOString();
    }

    // Only set payment policy acceptance timestamp if transitioning from not accepted to accepted
    if (
      parsed.hasAcknowledgedPaymentPolicy &&
      !currentForm.payment_policy_accepted_at
    ) {
      acceptanceUpdates.payment_policy_accepted_at = new Date().toISOString();
    }

    // Only update if there are acceptance fields to update
    if (Object.keys(acceptanceUpdates).length > 0) {
      const { error: updateError } = await supabase
        .schema('public')
        .from('registration_forms')
        .update(acceptanceUpdates)
        .eq('id', registrationFormId);

      if (updateError) {
        console.error('Registration form update error:', updateError);
        return new NextResponse(updateError.message, {
          status: 500,
          headers: response?.headers,
        });
      }
    }

    // 4. Handle students - delete existing and create new ones
    // First, delete all existing students for this registration form
    const { error: deleteError } = await supabase
      .schema('public')
      .from('students')
      .delete()
      .eq('registration_form_id', registrationFormId);

    if (deleteError) {
      console.error('Student deletion error:', deleteError);
      return new NextResponse(deleteError.message, {
        status: 500,
        headers: response?.headers,
      });
    }

    // Then, insert new students (only if they have required fields)
    const validStudents = parsed.students.filter(
      (student) => student.name && student.school_id && student.route_option_id,
    );

    if (validStudents.length > 0) {
      const studentsToInsert = validStudents.map((student) => ({
        registration_form_id: registrationFormId,
        name: student.name,
        age: student.age || null,
        grade: student.grade || null,
        school_id: student.school_id!,
        route_option_id: student.route_option_id!,
        requested_door_to_door: student.door_to_door_selected || false,
        door_to_door_pickup_address:
          student.door_to_door_pickup_address || null,
      }));

      const { data: insertedStudents, error: studentError } = await supabase
        .schema('public')
        .from('students')
        .insert(studentsToInsert)
        .select('id');

      if (studentError) {
        console.error('Student insertion error:', studentError);
        return new NextResponse(studentError.message, {
          status: 500,
          headers: response?.headers,
        });
      }

      // Insert preferred stops for each student
      if (insertedStudents) {
        const preferredStopsInserts: any[] = [];
        insertedStudents.forEach((insertedStudent, idx) => {
          const studentPreferredStops = validStudents[idx].preferred_stops;
          if (studentPreferredStops) {
            Object.entries(studentPreferredStops).forEach(
              ([routeRunId, stopId]) => {
                preferredStopsInserts.push({
                  student_id: insertedStudent.id,
                  route_run_id: parseInt(routeRunId),
                  stop_id: stopId,
                });
              },
            );
          }
        });

        if (preferredStopsInserts.length > 0) {
          const { error: preferredStopsError } = await supabase
            .schema('public')
            .from('student_preferred_stops')
            .insert(preferredStopsInserts);

          if (preferredStopsError) {
            console.error('Preferred stops error:', preferredStopsError);
            // Don't fail entire sync if preferred stops fail
          }
        }
      }
    }

    // 5. Sync with QuickBooks
    try {
      if (parsed.parentInfo.address_components) {
        await syncParentProfile(supabase, {
          userId: userId,
          email: parsed.parentInfo.email,
          firstName: parsed.parentInfo.first_name,
          lastName: parsed.parentInfo.last_name,
          phoneNumber: parsed.parentInfo.phone_number,
          address: {
            line1:
              parsed.parentInfo.address_components.addressLine1 ?? undefined,
            line2:
              parsed.parentInfo.address_components.addressLine2 ?? undefined,
            city: parsed.parentInfo.address_components.city ?? undefined,
            state: parsed.parentInfo.address_components.state ?? undefined,
            postalCode: parsed.parentInfo.address_components.zip ?? undefined,
            country: parsed.parentInfo.address_components.country ?? undefined,
          },
        });
      } else {
        await syncParentProfile(supabase, {
          userId: userId,
          email: parsed.parentInfo.email,
          firstName: parsed.parentInfo.first_name,
          lastName: parsed.parentInfo.last_name,
          phoneNumber: parsed.parentInfo.phone_number,
        });
      }
    } catch (qbError) {
      // Don't fail the sync if QuickBooks sync fails
      console.error('QuickBooks sync error:', qbError);
    }

    return NextResponse.json(
      {
        success: true,
        registrationFormId,
        message: 'Registration data synced successfully',
      },
      { headers: response?.headers },
    );
  } catch (error) {
    console.error('Sync error:', error);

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

    return new NextResponse('Internal Server Error', {
      status: 500,
    });
  }
};
