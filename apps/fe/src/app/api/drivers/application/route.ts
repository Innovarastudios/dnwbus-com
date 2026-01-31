import { NextRequest, NextResponse } from 'next/server';
import { DriverApplicationConfirmationEmail } from '@dnwcloud/emails/emails/driver-application-confirmation';
import { DriverApplicationNotificationEmail } from '@dnwcloud/emails/emails/driver-application-notification';
import { Resend } from 'resend';
import { z } from 'zod';
import { config } from '@/lib/config';

const driverApplicationSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number is required'),
  details: z.string().min(1, 'Details are required'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = driverApplicationSchema.parse(body);

    if (!config.resend.apiKey) {
      console.error('Resend API key is not configured');
      return NextResponse.json(
        {
          success: false,
          message:
            'Email service is not configured. Please contact us directly at office@dnwbus.com',
        },
        { status: 503 },
      );
    }

    const resend = new Resend(config.resend.apiKey);
    const submittedAt = new Date().toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
    });

    const emailData = {
      site_url: config.siteUrl,
      name: validatedData.name,
      email: validatedData.email,
      phone: validatedData.phone,
      details: validatedData.details,
      submitted_at: submittedAt,
    };

    const [customerEmailResult, officeEmailResult] = await Promise.allSettled([
      resend.emails.send({
        from: `Darchei Noam Ways <${config.resend.fromEmail}>`,
        to: [validatedData.email],
        subject:
          'Thank You for Your Driver Application - Darchei Noam Ways',
        react: DriverApplicationConfirmationEmail({
          site_url: emailData.site_url,
          name: emailData.name,
          email: emailData.email,
          phone: emailData.phone,
          details: emailData.details,
        }),
      }),

      resend.emails.send({
        from: `DNW Website <${config.resend.fromEmail}>`,
        to: ['office@dnwbus.com'],
        subject: `Job Application from ${validatedData.name}`,
        react: DriverApplicationNotificationEmail(emailData),
      }),
    ]);

    const customerEmailFailed =
      customerEmailResult.status === 'rejected' ||
      (customerEmailResult.status === 'fulfilled' &&
        customerEmailResult.value.error);

    const officeEmailFailed =
      officeEmailResult.status === 'rejected' ||
      (officeEmailResult.status === 'fulfilled' &&
        officeEmailResult.value.error);

    if (customerEmailFailed) {
      console.error(
        'Failed to send applicant confirmation email:',
        customerEmailResult.status === 'rejected'
          ? customerEmailResult.reason
          : (
              customerEmailResult as {
                status: 'fulfilled';
                value: { error: unknown };
              }
            ).value.error,
      );
    }

    if (officeEmailFailed) {
      console.error(
        'Failed to send office notification email:',
        officeEmailResult.status === 'rejected'
          ? officeEmailResult.reason
          : (
              officeEmailResult as {
                status: 'fulfilled';
                value: { error: unknown };
              }
            ).value.error,
      );
    }

    if (customerEmailFailed && officeEmailFailed) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Failed to submit application. Please try again or contact us directly at office@dnwbus.com',
        },
        { status: 500 },
      );
    }

    let message = 'Your driver application has been submitted successfully!';
    if (customerEmailFailed) {
      message =
        'Your application has been submitted, but the confirmation email could not be sent. Our team will still receive and review your application.';
    } else if (officeEmailFailed) {
      console.error(
        'Office notification failed but applicant confirmation sent',
      );
    }

    return NextResponse.json(
      {
        success: true,
        message,
      },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid form data',
          errors: error.errors,
        },
        { status: 400 },
      );
    }

    console.error('Driver application submission error:', error);
    return NextResponse.json(
      {
        success: false,
        message:
          'An unexpected error occurred. Please try again or contact us directly.',
      },
      { status: 500 },
    );
  }
}
