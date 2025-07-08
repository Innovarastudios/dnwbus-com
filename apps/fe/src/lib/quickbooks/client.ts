import QuickBooks from 'node-quickbooks';
import type {
  QuickBooksClient,
  QuickBooksCustomer,
  QuickBooksError,
  QuickBooksQueryResponse,
} from './types';

interface QuickBooksSettings {
  access_token: string;
  refresh_token?: string;
  company_id: string;
  environment: string;
}

export function createQuickBooksClient(settings: QuickBooksSettings) {
  const clientId = process.env.QB_CLIENT_ID;
  const clientSecret = process.env.QB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('QuickBooks app credentials not configured');
  }

  return new QuickBooks(
    clientId,
    clientSecret,
    settings.access_token,
    false, // tokenSecret not needed for OAuth2
    settings.company_id,
    settings.environment === 'sandbox',
    false, // debug
    '70', // minorversion
    settings.refresh_token || '',
    '2.0', // OAuth version
  );
}

export async function syncParentToQuickBooks(
  qbClient: QuickBooksClient,
  parent: {
    email: string;
    first_name: string;
    last_name: string;
    phone_number?: string;
    street_address?: string;
    city?: string;
    state?: string;
    zip_code?: string;
  },
): Promise<string> {
  return new Promise((resolve, reject) => {
    // Search for existing customer by email
    const query = `SELECT * FROM Customer WHERE PrimaryEmailAddr = '${parent.email}'`;

    qbClient.findCustomers(
      { query },
      (err: QuickBooksError | null, customers: QuickBooksQueryResponse) => {
        if (err) {
          reject(err);
          return;
        }

        // If customer exists, return their ID
        if (customers?.QueryResponse?.Customer?.[0]) {
          resolve(customers.QueryResponse.Customer[0].Id);
          return;
        }

        // Create new customer
        const customerData: Partial<QuickBooksCustomer> = {
          DisplayName: `${parent.first_name} ${parent.last_name}`,
          GivenName: parent.first_name,
          FamilyName: parent.last_name,
        };

        if (parent.email) {
          customerData.PrimaryEmailAddr = { Address: parent.email };
        }

        if (parent.phone_number) {
          customerData.PrimaryPhone = { FreeFormNumber: parent.phone_number };
        }

        if (parent.street_address) {
          customerData.BillAddr = {
            Line1: parent.street_address,
            City: parent.city,
            CountrySubDivisionCode: parent.state,
            PostalCode: parent.zip_code,
            Country: 'USA',
          };
        }

        qbClient.createCustomer(
          customerData,
          (createErr: QuickBooksError | null, customer: QuickBooksCustomer) => {
            if (createErr) {
              reject(createErr);
            } else {
              resolve(customer.Id);
            }
          },
        );
      },
    );
  });
}
