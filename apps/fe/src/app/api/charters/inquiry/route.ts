import { NextRequest, NextResponse } from 'next/server';
import { CharterInquiryConfirmationEmail } from '@dnwcloud/emails/emails/charter-inquiry-confirmation';
import { CharterInquiryNotificationEmail } from '@dnwcloud/emails/emails/charter-inquiry-notification';
import { Resend } from 'resend';
import { z } from 'zod';
import { config } from '@/lib/config';

// Define the schema for charter inquiry form validation
const charterInquirySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number is required'),
  details: z.string().min(1, 'Details are required'),
});

export async function POST(request: NextRequest) {
  try {
    // Parse and validate the request body
    const body = await request.json();
    const validatedData = charterInquirySchema.parse(body);

    // Initialize Resend client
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

    // Prepare email data
    const emailData = {
      site_url: config.siteUrl,
      name: validatedData.name,
      email: validatedData.email,
      phone: validatedData.phone,
      details: validatedData.details,
      submitted_at: submittedAt,
    };

    // Send both emails concurrently
    const [customerEmailResult, officeEmailResult] = await Promise.allSettled([
      // Send confirmation email to customer
      resend.emails.send({
        from: `Darchei Noam Ways <${config.resend.fromEmail}>`,
        to: [validatedData.email],
        subject: 'Thank You for Your Charter Inquiry - Darchei Noam Ways',
        react: CharterInquiryConfirmationEmail({
          site_url: emailData.site_url,
          name: emailData.name,
          email: emailData.email,
          phone: emailData.phone,
          details: emailData.details,
        }),
      }),

      // Send notification email to office
      resend.emails.send({
        from: `DNW Website <${config.resend.fromEmail}>`,
        to: ['office@dnwbus.com'],
        subject: `New Charter Inquiry from ${validatedData.name}`,
        react: CharterInquiryNotificationEmail(emailData),
      }),
    ]);

    // Check results
    const customerEmailFailed =
      customerEmailResult.status === 'rejected' ||
      (customerEmailResult.status === 'fulfilled' &&
        customerEmailResult.value.error);

    const officeEmailFailed =
      officeEmailResult.status === 'rejected' ||
      (officeEmailResult.status === 'fulfilled' &&
        officeEmailResult.value.error);

    // Log any errors
    if (customerEmailFailed) {
      console.error(
        'Failed to send customer confirmation email:',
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

    // If both emails failed, return error
    if (customerEmailFailed && officeEmailFailed) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Failed to send inquiry. Please try again or contact us directly at office@dnwbus.com',
        },
        { status: 500 },
      );
    }

    // If at least one email was sent successfully, consider it a success
    // but include a warning if one failed
    let message = 'Your charter inquiry has been submitted successfully!';
    if (customerEmailFailed) {
      message =
        'Your inquiry has been submitted, but the confirmation email could not be sent. Our team will still receive and respond to your request.';
    } else if (officeEmailFailed) {
      // Customer got their email, but office didn't - still a success from customer perspective
      console.error(
        'Office notification failed but customer confirmation sent',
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
    // Handle validation errors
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

    // Handle other errors
    console.error('Charter inquiry submission error:', error);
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
