import { NextRequest, NextResponse } from 'next/server';
import { ContactConfirmationEmail } from '@dnwcloud/emails/emails/contact-confirmation';
import { ContactNotificationEmail } from '@dnwcloud/emails/emails/contact-notification';
import { Resend } from 'resend';
import { z } from 'zod';
import { config } from '@/lib/config';

const contactSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number is required'),
  message: z.string().min(1, 'Message is required'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = contactSchema.parse(body);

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

    const fullName = `${validatedData.firstName} ${validatedData.lastName}`;

    const emailData = {
      site_url: config.siteUrl,
      firstName: validatedData.firstName,
      lastName: validatedData.lastName,
      name: fullName,
      email: validatedData.email,
      phone: validatedData.phone,
      message: validatedData.message,
      submitted_at: submittedAt,
    };

    const [customerEmailResult, officeEmailResult] = await Promise.allSettled([
      resend.emails.send({
        from: `Darchei Noam Ways <${config.resend.fromEmail}>`,
        to: [validatedData.email],
        subject:
          'Thank You for Contacting Us - Darchei Noam Ways',
        react: ContactConfirmationEmail({
          site_url: emailData.site_url,
          name: fullName,
          email: emailData.email,
          phone: emailData.phone,
          message: emailData.message,
        }),
      }),

      resend.emails.send({
        from: `DNW Website <${config.resend.fromEmail}>`,
        to: ['office@dnwbus.com'],
        subject: `New Contact Form Message from ${fullName}`,
        react: ContactNotificationEmail(emailData),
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

    if (customerEmailFailed && officeEmailFailed) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Failed to send your message. Please try again or contact us directly at office@dnwbus.com',
        },
        { status: 500 },
      );
    }

    let message = 'Your message has been sent successfully!';
    if (customerEmailFailed) {
      message =
        'Your message has been sent, but the confirmation email could not be delivered. Our team will still receive and respond to your message.';
    } else if (officeEmailFailed) {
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

    console.error('Contact form submission error:', error);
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
