import { NextResponse } from 'next/server';
import { checkAdmin } from '@/lib/auth/utils';
import { createQuickBooksClient } from '@/lib/quickbooks/client';
import type {
  QuickBooksCustomer,
  QuickBooksError,
  QuickBooksQueryResponse,
} from '@/lib/quickbooks/types';
import { clientFromServerContext } from '@/lib/supabase/server';

export async function GET(): Promise<Response> {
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

    // Create QuickBooks client
    const qbClient = createQuickBooksClient(settings);

    // Get all customers from QuickBooks
    return new Promise<Response>((resolve) => {
      qbClient.findCustomers(
        { limit: 20 }, // Get first 20 customers
        (err: QuickBooksError | null, customers: QuickBooksQueryResponse) => {
          if (err) {
            console.error('QuickBooks error:', err);
            resolve(
              NextResponse.json(
                { error: 'Failed to fetch customers from QuickBooks' },
                { status: 500 },
              ),
            );
            return;
          }

          const customerList = customers?.QueryResponse?.Customer || [];

          resolve(
            NextResponse.json({
              count: customerList.length,
              customers: customerList.map((c: QuickBooksCustomer) => ({
                id: c.Id,
                displayName: c.DisplayName,
                email: c.PrimaryEmailAddr?.Address,
                phone: c.PrimaryPhone?.FreeFormNumber,
                createdTime: c.MetaData?.CreateTime,
              })),
              companyId: settings.company_id,
              environment: settings.environment,
            }),
          );
        },
      );
    });
  } catch (error) {
    console.error('QuickBooks customers error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
