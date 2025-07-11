import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/service-role';

export async function POST(request: NextRequest) {
  try {
    const { userId, email } = await request.json();

    if (!userId || !email) {
      return NextResponse.json(
        { message: 'User ID and email are required' },
        { status: 400 }
      );
    }

    // Create a service role client to access auth admin functions
    const supabase = createServiceClient();

    // Check if user exists and get their status
    const { data: user, error: userError } = await supabase.auth.admin.getUserById(
      userId
    );

    if (userError || !user) {
      return NextResponse.json(
        { message: 'User not found' },
        { status: 404 }
      );
    }

    // Check if user is already confirmed
    if (user.user.email_confirmed_at) {
      return NextResponse.json(
        { message: 'User email is already confirmed' },
        { status: 400 }
      );
    }

    // Generate a new invite link for the user
    // For existing users, we use 'magiclink' type instead of 'signup'
    const { data, error } = await supabase.auth.admin.generateLink({
      type: 'magiclink',
      email: email,
      options: {
        redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/portal`,
      },
    });

    if (error) {
      console.error('Error generating signup link:', error);
      return NextResponse.json(
        { message: 'Failed to generate signup link' },
        { status: 500 }
      );
    }

    // Send the email using Resend API directly
    // Since the edge function expects a webhook from Supabase,
    // we'll call Resend directly here
    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      console.error('RESEND_API_KEY not configured');
      return NextResponse.json(
        { message: 'Email service not configured' },
        { status: 500 }
      );
    }

    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: 'Darchei Noam Ways <office@dnwbus.com>',
        to: [email],
        subject: 'Welcome to the DNW Family!',
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #4c4a4b;">Welcome to Darchei Noam Ways</h2>
            <p style="color: #4c4a4b; font-size: 16px;">Confirm your email to sign in to the DNW Parent Portal.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${data.properties?.action_link}" style="background-color: #ecac19; color: #4c4a4b; padding: 12px 30px; text-decoration: none; border-radius: 3px; display: inline-block; font-size: 16px;">Get started</a>
            </div>
            <p style="color: #666; font-size: 14px;">Or copy and paste this link into your browser:</p>
            <p style="background-color: #f4f4f4; padding: 12px; border-radius: 4px; font-family: monospace; font-size: 14px; word-break: break-all;">${data.properties?.action_link}</p>
            <p style="color: #4c4a4b;">Best,<br><br>The DNW Team</p>
            <hr style="border-color: #e0e0e0; margin: 30px 0;">
            <p style="color: #4c4a4b; font-size: 12px; text-align: center;">
              <strong style="color: #ecac19;">Darchei Noam Ways</strong> - Your Partner In Safe, Reliable School Bus Transportation.
            </p>
          </div>
        `,
      }),
    });

    if (!resendResponse.ok) {
      const resendError = await resendResponse.json();
      console.error('Resend API error:', resendError);
      return NextResponse.json(
        { message: 'Failed to send email' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: 'Signup email sent successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error in resend-signup-email:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}