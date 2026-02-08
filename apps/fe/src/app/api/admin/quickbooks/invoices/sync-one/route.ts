import { NextResponse } from 'next/server';
import { checkAdmin } from '@/lib/auth/utils';
import {
  createQuickBooksClient,
  QuickBooksSettings,
  refreshQuickBooksToken,
} from '@/lib/quickbooks/client';
import {
  createSyncInvoiceDependencies,
  syncInvoiceToQuickBooks,
} from '@/lib/quickbooks/invoiceSync';
import { clientFromServerContext } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    // Check if user is admin
    const isAdmin = await checkAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get invoiceId from request body
    const { invoiceId } = await request.json();

    if (!invoiceId) {
      return NextResponse.json(
        { error: 'invoiceId is required' },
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

    // Try to sync with current token, and retry with refreshed token if it fails
    // Convert null to undefined for refresh_token to match client interface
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

      // Create dependencies and sync invoice
      const deps = createSyncInvoiceDependencies(supabase, qbClient);
      const result = await syncInvoiceToQuickBooks(invoiceId, deps);

      if (!result.success) {
        // Check if this is a token expiration error (QB returns various messages)
        const isTokenError =
          result.errorCode === 'QB_ERROR' &&
          result.error &&
          (result.error.includes('401') ||
            result.error.toLowerCase().includes('token') ||
            result.error.toLowerCase().includes('unauthorized') ||
            result.error.toLowerCase().includes('authenticationfailed'));

        // If token error and we haven't retried yet, refresh and retry
        if (isTokenError && !retried) {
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
            return NextResponse.json(
              {
                success: false,
                error:
                  refreshResult.error ||
                  'QuickBooks token expired and refresh failed. Please reconnect to QuickBooks.',
                errorCode: 'TOKEN_REFRESH_FAILED',
              },
              { status: 401 },
            );
          }
        }

        // Return specific error codes for client-side handling
        const statusCode =
          result.errorCode === 'INVOICE_NOT_FOUND' ||
          result.errorCode === 'REGISTRATION_NOT_FOUND' ||
          result.errorCode === 'PROFILE_NOT_FOUND'
            ? 404
            : 400;

        return NextResponse.json(
          {
            success: false,
            error: result.error,
            errorCode: result.errorCode,
          },
          { status: statusCode },
        );
      }

      return NextResponse.json({
        success: true,
        quickbooksInvoiceId: result.quickbooksInvoiceId,
        message: `Invoice synced successfully to QuickBooks (ID: ${result.quickbooksInvoiceId})`,
      });
    }
  } catch (error) {
    console.error('QuickBooks invoice sync-one error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
