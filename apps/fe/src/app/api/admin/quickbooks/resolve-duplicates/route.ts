import { NextResponse } from 'next/server';
import { checkAdmin } from '@/lib/auth/utils';
import {
  createQuickBooksClient,
  syncParentToQuickBooks,
} from '@/lib/quickbooks/client';
import { clientFromServerContext } from '@/lib/supabase/server';

interface ResolveRequest {
  resolutions: Array<{
    profileId: string;
    newName: string;
  }>;
}

export async function POST(request: Request) {
  try {
    // Check if user is admin
    const isAdmin = await checkAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: ResolveRequest = await request.json();
    const { resolutions } = body;

    if (!resolutions || resolutions.length === 0) {
      return NextResponse.json(
        { error: 'No resolutions provided' },
        { status: 400 },
      );
    }

    const supabase = await clientFromServerContext();

    // Get QuickBooks settings
    const { data: settings, error: settingsError } = await supabase
      .from('quickbooks_settings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (settingsError || !settings || !settings.access_token) {
      return NextResponse.json(
        { error: 'QuickBooks not connected' },
        { status: 400 },
      );
    }

    // Create QuickBooks client with database settings
    let qbClient;
    try {
      qbClient = createQuickBooksClient(settings);
    } catch (clientError) {
      console.error('Error creating QuickBooks client:', clientError);
      return NextResponse.json(
        {
          error: `Failed to create QuickBooks client: ${clientError instanceof Error ? clientError.message : 'Unknown error'}`,
        },
        { status: 500 },
      );
    }

    let successCount = 0;
    let errorCount = 0;
    const errors: string[] = [];

    for (const resolution of resolutions) {
      try {
        // Get profile data
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', resolution.profileId)
          .single();

        if (!profile) {
          errorCount++;
          errors.push(`Profile ${resolution.profileId} not found`);
          continue;
        }

        // Get email from auth.users
        const { data: emailData } = await supabase
          .rpc('get_user_email', { user_id: profile.id })
          .single();

        const email = (emailData as { email?: string })?.email;

        if (!email) {
          errorCount++;
          errors.push(`No email found for ${resolution.newName}`);
          continue;
        }

        // Get primary address for the user
        const { data: addressData } = await supabase
          .from('addresses')
          .select('*')
          .eq('user_id', profile.id)
          .eq('address_type', 'primary')
          .single();

        // Prepare parent data with the new name
        const [firstName, ...lastNameParts] = resolution.newName.split(' ');
        const lastName = lastNameParts.join(' ');

        const parentData = {
          email: email,
          first_name: firstName || profile.first_name,
          last_name: lastName || profile.last_name,
          phone_number: profile.phone_number,
          street_address: addressData?.address_line1 || undefined,
          city: addressData?.city || undefined,
          state: addressData?.state || undefined,
          zip_code: addressData?.zip || undefined,
          country: addressData?.country || 'Canada',
          // Override the display name
          display_name_override: resolution.newName,
        };

        const customerId = await syncParentToQuickBooks(qbClient, parentData);

        // Update the profile with the QuickBooks customer ID
        await supabase
          .from('profiles')
          .update({ quickbooks_customer_id: customerId })
          .eq('id', profile.id);

        successCount++;
      } catch (error) {
        errorCount++;
        errors.push(
          `Failed to create ${resolution.newName}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        );
        console.error(
          `Error resolving duplicate for profile ${resolution.profileId}:`,
          error,
        );
      }
    }

    const message = `Resolved ${successCount} duplicates successfully`;
    const fullMessage =
      errorCount > 0 ? `${message}, ${errorCount} failed.` : message;

    return NextResponse.json({
      message: fullMessage,
      success: successCount,
      errors: errorCount,
      details: errors.length > 0 ? errors : undefined,
    });
  } catch (error) {
    console.error('QuickBooks resolve duplicates error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
