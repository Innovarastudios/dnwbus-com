import { NextResponse } from 'next/server';
import { checkAdmin } from '@/lib/auth/utils';
import {
  createQuickBooksClient,
  syncParentToQuickBooks,
} from '@/lib/quickbooks/client';
import type { QuickBooksError } from '@/lib/quickbooks/types';
import { clientFromServerContext } from '@/lib/supabase/server';

export async function POST() {
  try {
    // Check if user is admin
    const isAdmin = await checkAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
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

    // Get all profiles (parents) who don't have a QuickBooks customer ID
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .is('quickbooks_customer_id', null)
      .limit(50); // Process in batches

    if (profilesError) {
      console.error('Error fetching profiles:', profilesError);
      return NextResponse.json(
        { error: `Failed to fetch profiles: ${profilesError.message}` },
        { status: 500 },
      );
    }

    if (!profiles || profiles.length === 0) {
      return NextResponse.json({ message: 'No customers to sync' });
    }

    // Sync each parent to QuickBooks
    let successCount = 0;
    let errorCount = 0;
    const errors: string[] = [];
    const duplicates: Array<{
      profileId: string;
      originalName: string;
      email: string;
    }> = [];

    for (const profile of profiles) {
      // Get email first, outside the try block so it's available for error handling
      const { data: emailData, error: emailError } = await supabase
        .rpc('get_user_email', { user_id: profile.id })
        .single();

      const email = (emailData as { email?: string })?.email;

      if (!email || emailError) {
        errorCount++;
        errors.push(
          `Skipped ${profile.first_name} ${profile.last_name}: No email address found`,
        );
        continue;
      }

      try {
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
          // Add address fields from addresses table
          street_address: addressData?.address_line1 || undefined,
          city: addressData?.city || undefined,
          state: addressData?.state || undefined,
          zip_code: addressData?.zip || undefined,
          country: addressData?.country || 'Canada',
        };

        const customerId = await syncParentToQuickBooks(qbClient, parentData);

        // Update the profile with the QuickBooks customer ID
        await supabase
          .from('profiles')
          .update({ quickbooks_customer_id: customerId })
          .eq('id', profile.id);

        successCount++;
      } catch (error) {
        const qbError = error as QuickBooksError;
        // Check if error is due to duplicate name
        if (qbError?.Fault?.Error?.[0]?.code === '6240') {
          duplicates.push({
            profileId: profile.id,
            originalName: `${profile.first_name} ${profile.last_name}`,
            email: email,
          });
          continue;
        }

        // Check if error is due to expired token
        if (
          qbError?.Fault?.Error?.[0]?.code === '3200' ||
          qbError?.Fault?.Error?.[0]?.Message?.includes('Token expired')
        ) {
          try {
            // Try to refresh the token
            const tokenUrl =
              'https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer';

            const params = new URLSearchParams({
              grant_type: 'refresh_token',
              refresh_token: settings.refresh_token || '',
            });

            const refreshResponse = await fetch(tokenUrl, {
              method: 'POST',
              headers: {
                Accept: 'application/json',
                'Content-Type': 'application/x-www-form-urlencoded',
                Authorization: `Basic ${Buffer.from(`${process.env.QB_CLIENT_ID}:${process.env.QB_CLIENT_SECRET}`).toString('base64')}`,
              },
              body: params.toString(),
            });

            const refreshData = await refreshResponse.json();

            if (refreshResponse.ok) {
              // Update the tokens in the database
              await supabase
                .from('quickbooks_settings')
                .update({
                  access_token: refreshData.access_token,
                  refresh_token: refreshData.refresh_token,
                  updated_at: new Date().toISOString(),
                })
                .eq('id', settings.id);

              return NextResponse.json(
                {
                  error:
                    'Token expired and was refreshed. Please try syncing again.',
                },
                { status: 401 },
              );
            } else {
              console.error('Token refresh failed:', refreshData);
              return NextResponse.json(
                {
                  error:
                    'Token expired and refresh failed. Please reconnect to QuickBooks.',
                },
                { status: 401 },
              );
            }
          } catch (refreshError) {
            console.error('Error refreshing token:', refreshError);
            return NextResponse.json(
              {
                error:
                  'Token expired and refresh failed. Please reconnect to QuickBooks.',
              },
              { status: 401 },
            );
          }
        }

        errorCount++;
        errors.push(
          `Failed to sync ${profile.first_name} ${profile.last_name}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        );
        console.error(`Error syncing profile ${profile.id}:`, error);
      }
    }

    const message = `Synced ${successCount} customers successfully`;
    let fullMessage = message;

    if (errorCount > 0) {
      fullMessage += `, ${errorCount} failed`;
    }

    if (duplicates.length > 0) {
      fullMessage += `, ${duplicates.length} duplicates found`;
    }

    return NextResponse.json(
      {
        message: fullMessage,
        success: successCount,
        errors: errorCount,
        duplicates: duplicates.length > 0 ? duplicates : undefined,
        details: errors.length > 0 ? errors : undefined,
      },
      { status: errorCount > 0 && successCount === 0 ? 500 : 200 },
    );
  } catch (error) {
    console.error('QuickBooks sync error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
