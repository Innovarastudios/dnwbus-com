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

    // Fetch one page of customers
    const fetchPage = (
      offset: number,
      limit: number,
    ): Promise<QuickBooksCustomer[]> =>
      new Promise((resolve, reject) => {
        qbClient.findCustomers(
          { limit, offset },
          (
            err: QuickBooksError | null,
            customers: QuickBooksQueryResponse,
          ) => {
            if (err) {
              reject(err);
              return;
            }
            resolve(customers?.QueryResponse?.Customer || []);
          },
        );
      });

    // Paginate through all customers
    const PAGE_SIZE = 1000;
    let allCustomers: QuickBooksCustomer[] = [];
    let offset = 1; // QuickBooks uses 1-based startPosition

    try {
      while (true) {
        const page = await fetchPage(offset, PAGE_SIZE);
        allCustomers = allCustomers.concat(page);
        if (page.length < PAGE_SIZE) break;
        offset += PAGE_SIZE;
      }
    } catch (err) {
      console.error('QuickBooks error:', err);
      return NextResponse.json(
        { error: 'Failed to fetch customers from QuickBooks' },
        { status: 500 },
      );
    }

    return NextResponse.json({
      count: allCustomers.length,
      customers: allCustomers.map((c: QuickBooksCustomer) => ({
        id: c.Id,
        displayName: c.DisplayName,
        email: c.PrimaryEmailAddr?.Address,
        phone: c.PrimaryPhone?.FreeFormNumber,
        createdTime: c.MetaData?.CreateTime,
      })),
      companyId: settings.company_id,
      environment: settings.environment,
    });
  } catch (error) {
    console.error('QuickBooks customers error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
