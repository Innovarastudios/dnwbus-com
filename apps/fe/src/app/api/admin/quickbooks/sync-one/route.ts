import { NextResponse } from 'next/server';
import { checkAdmin } from '@/lib/auth/utils';
import {
  createQuickBooksClient,
  QuickBooksSettings,
  refreshQuickBooksToken,
  syncParentToQuickBooks,
} from '@/lib/quickbooks/client';
import type { QuickBooksError } from '@/lib/quickbooks/types';
import { clientFromServerContext } from '@/lib/supabase/server';

function isTokenExpiredError(error: QuickBooksError): boolean {
  return (
    error?.Fault?.Error?.[0]?.code === '3200' ||
    error?.Fault?.Error?.[0]?.Message?.includes('Token expired') ||
    error?.Fault?.Error?.[0]?.Message?.includes('AuthenticationFailed') ||
    false
  );
}

export async function POST(request: Request) {
  try {
    // Check if user is admin
    const isAdmin = await checkAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get profileId from request body
    const { profileId } = await request.json();

    if (!profileId) {
      return NextResponse.json(
        { error: 'profileId is required' },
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

    // Get the profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', profileId)
      .single();

    if (profileError || !profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // Get email for this profile
    const { data: emailData, error: emailError } = await supabase
      .rpc('get_user_email', { user_id: profile.id })
      .single();

    const email = (emailData as { email?: string })?.email;

    if (!email || emailError) {
      return NextResponse.json(
        {
          success: false,
          profileId: profile.id,
          error: 'general',
          message: `No email address found for ${profile.first_name} ${profile.last_name}`,
        },
        { status: 200 },
      );
    }

    // Get primary address for the user
    const { data: addressData } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', profile.id)
      .eq('address_type', 'primary')
      .single();

    // Prepare parent data for QuickBooks
    const parentData = {
      email: email,
      first_name: profile.first_name,
      last_name: profile.last_name,
      phone_number: profile.phone_number,
      street_address: addressData?.address_line1 || undefined,
      city: addressData?.city || undefined,
      state: addressData?.state || undefined,
      zip_code: addressData?.zip || undefined,
      country: addressData?.country || 'Canada',
    };

    // Try to sync with current token, and retry with refreshed token if it fails
    let currentSettings: QuickBooksSettings = {
      id: settings.id,
      access_token: settings.access_token,
      refresh_token: settings.refresh_token ?? undefined,
      company_id: settings.company_id ?? '',
      environment: settings.environment,
    };
    let retried = false;

    while (true) {
      // Create QuickBooks client with current settings
      let qbClient;
      try {
        qbClient = createQuickBooksClient(currentSettings);
      } catch (clientError) {
        console.error('Error creating QuickBooks client:', clientError);
        return NextResponse.json(
          {
            error: `Failed to create QuickBooks client: ${clientError instanceof Error ? clientError.message : 'Unknown error'}`,
          },
          { status: 500 },
        );
      }

      try {
        const customerId = await syncParentToQuickBooks(qbClient, parentData);

        // Update the profile with the QuickBooks customer ID
        await supabase
          .from('profiles')
          .update({ quickbooks_customer_id: customerId })
          .eq('id', profile.id);

        return NextResponse.json({
          success: true,
          profileId: profile.id,
          customerId: customerId,
          displayName: `${profile.first_name} ${profile.last_name}`,
          message: `Synced ${profile.first_name} ${profile.last_name} successfully`,
        });
      } catch (error) {
        const qbError = error as QuickBooksError;

        // Check if error is due to expired token and we haven't retried yet
        if (isTokenExpiredError(qbError) && !retried) {
          console.log('Token appears expired, attempting refresh...');
          const refreshResult = await refreshQuickBooksToken(
            supabase,
            currentSettings,
          );

          if (refreshResult.success && refreshResult.settings) {
            currentSettings = refreshResult.settings;
            retried = true;
            continue; // Retry with new token
          } else {
            return NextResponse.json({
              success: false,
              profileId: profile.id,
              error: 'token_expired',
              message:
                refreshResult.error ||
                'QuickBooks token expired and refresh failed. Please reconnect to QuickBooks.',
            });
          }
        }

        // Check if error is due to duplicate name
        if (qbError?.Fault?.Error?.[0]?.code === '6240') {
          return NextResponse.json({
            success: false,
            profileId: profile.id,
            error: 'duplicate',
            originalName: `${profile.first_name} ${profile.last_name}`,
            email: email,
            message: `Duplicate name found for ${profile.first_name} ${profile.last_name}`,
          });
        }

        // General error
        console.error(`Error syncing profile ${profile.id}:`, error);
        return NextResponse.json({
          success: false,
          profileId: profile.id,
          error: 'general',
          message: `Failed to sync ${profile.first_name} ${profile.last_name}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        });
      }
    }
  } catch (error) {
    console.error('QuickBooks sync-one error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
