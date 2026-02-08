import { NextRequest, NextResponse } from 'next/server';
import { DnwConfirmationEmail } from '@dnwcloud/emails/emails/confirmation';
import { Resend } from 'resend';
import { z } from 'zod';
import { getAuthServiceFactory } from '@/lib/auth/server';
import { config } from '@/lib/config';
import { generateInvoicesForRegistration } from '@/lib/invoices/service';
import { SupabaseRegistrationFormPersistenceService } from '@/lib/registration/infra/supabase';
import { clientFromServerContext } from '@/lib/supabase/server';

// Define the schema for the entire registration form state
const registrationSubmitSchema = z.object({
  // Registration form metadata
  schoolYear: z.number().default(2025),
});

export const POST = async (request: Request) => {
  try {
    const body = await request.json();
    const parsed = registrationSubmitSchema.parse(body);

    console.log('Submit registration request:', {
      schoolYear: parsed.schoolYear,
    });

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

    // Start a transaction-like approach
    const userId = user.id;

    // Check if registration form exists
    const { data: existingForm, error: formCheckError } = await supabase
      .schema('public')
      .from('registration_forms')
      .select('id, submitted_at')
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

    if (!existingForm) {
      return new NextResponse(
        'No form found for school year ' + parsed.schoolYear,
        {
          status: 404,
          headers: response?.headers,
        },
      );
    }

    const registrationFormId = existingForm.id;

    // For re-submission after unlock, we need to update the timestamp
    const { error: submitError } = await supabase
      .schema('public')
      .from('registration_forms')
      .update({
        submitted_at: new Date().toISOString(),
      })
      .eq('id', registrationFormId);

    if (submitError) {
      console.error('Registration form submit error:', submitError);
      return new NextResponse(submitError.message, {
        status: 500,
        headers: response?.headers,
      });
    }

    // Materialize route options for all students in this registration
    const registrationService = new SupabaseRegistrationFormPersistenceService(
      supabase,
    );
    const students =
      await registrationService.getStudentsByRegistrationFormId(
        registrationFormId,
      );

    for (const student of students) {
      try {
        await registrationService.materializeStudentRouteOption(student.id);
        console.log(`Materialized route option for student ${student.id}`);
      } catch (materializeError) {
        console.error(
          `Failed to materialize route option for student ${student.id}:`,
          materializeError,
        );
        return new NextResponse(
          `Failed to materialize pricing for student ${student.name || student.id}`,
          {
            status: 500,
            headers: response?.headers,
          },
        );
      }
    }

    // Generate invoices for the registration
    try {
      const invoiceResult = await generateInvoicesForRegistration(
        supabase,
        registrationFormId,
      );
      console.log(
        `Generated ${invoiceResult.invoiceCount} invoices for registration ${registrationFormId}`,
      );
    } catch (invoiceError) {
      console.error(
        `Failed to generate invoices for registration ${registrationFormId}:`,
        invoiceError,
      );
      return new NextResponse(
        'Failed to generate invoices for registration',
        {
          status: 500,
          headers: response?.headers,
        },
      );
    }

    // success! send email:
    if (config.resend.apiKey) {
      try {
        const resend = new Resend(config.resend.apiKey);
        const { error } = await resend.emails.send({
          from: `Darchei Noam Ways <${config.resend.fromEmail || 'office@dnwbus.com'}>`,
          to: [user!.email!],
          subject: 'Your 2025-2026 School Bus Registration Form was received!',
          react: DnwConfirmationEmail({
            site_url: config.siteUrl,
          }),
        });

        if (error) {
          console.error('Email send error:', error);
          return NextResponse.json(
            {
              success: true,
              registrationFormId,
              message:
                'Your registration form was submitted, but the confirmation email did not send. Please contact us to confirm your registration.',
            },
            { headers: response?.headers },
          );
        }
      } catch (emailError) {
        console.error('Email service error:', emailError);
        // Don't fail the registration if email fails
      }
    } else {
      console.warn(
        'RESEND_API_KEY not configured - skipping confirmation email',
      );
    }

    return NextResponse.json(
      {
        success: true,
        registrationFormId,
        message: 'Registration submitted successfully',
      },
      { headers: response?.headers },
    );
  } catch (error) {
    console.error('Submit error:', error);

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
