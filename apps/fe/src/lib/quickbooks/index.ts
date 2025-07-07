import { SupabaseClient } from '@supabase/supabase-js';
import QuickBooks from 'node-quickbooks';
import { config } from '../config';

export interface CustomerProfile {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  address?: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
}

interface QuickBooksClient {
  findCustomers(
    query: Record<string, string>,
  ): Promise<{ QueryResponse?: { Customer?: { Id: string }[] } }>;
  createCustomer(data: Record<string, unknown>): Promise<{ Id: string }>;
}

class MockQuickBooks implements QuickBooksClient {
  async findCustomers() {
    return { QueryResponse: {} };
  }
  async createCustomer() {
    return { Id: `mock-${Math.random().toString(36).slice(2)}` };
  }
}

function createClient(): QuickBooksClient {
  if (config.quickbooks.environment === 'mock') {
    return new MockQuickBooks();
  }
  return new QuickBooks(
    config.quickbooks.clientId ?? '',
    config.quickbooks.clientSecret ?? '',
    process.env.QB_ACCESS_TOKEN ?? '',
    false, // tokenSecret not needed for OAuth2
    config.quickbooks.companyId ?? '',
    config.quickbooks.environment === 'sandbox',
    false,
    '70',
    process.env.QB_REFRESH_TOKEN ?? '',
    '2.0',
  ) as unknown as QuickBooksClient;
}

export async function createOrGetCustomer(
  data: CustomerProfile,
): Promise<string> {
  const qb = createClient();
  const existing = await qb.findCustomers({ Email: data.email });
  const existingCustomer = existing?.QueryResponse?.Customer?.[0];
  if (existingCustomer) {
    return existingCustomer.Id;
  }
  const customerData: Record<string, unknown> = {
    DisplayName: `${data.firstName} ${data.lastName}`,
    PrimaryEmailAddr: { Address: data.email },
    PrimaryPhone: { FreeFormNumber: data.phoneNumber },
  };

  if (data.address) {
    customerData.BillAddr = {
      Line1: data.address.line1,
      Line2: data.address.line2 ?? '',
      City: data.address.city,
      CountrySubDivisionCode: data.address.state,
      PostalCode: data.address.postalCode,
      Country: data.address.country,
    };
  }

  const customer = await qb.createCustomer(customerData);
  return customer.Id;
}

export async function syncParentProfile(
  supabase: SupabaseClient,
  data: CustomerProfile,
): Promise<string> {
  const customerId = await createOrGetCustomer(data);
  await supabase
    .schema('public')
    .from('profiles')
    .update({ quickbooks_customer_id: customerId })
    .eq('id', data.userId);
  return customerId;
}
