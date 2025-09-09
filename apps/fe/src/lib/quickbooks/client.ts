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

  // QuickBooks constructor parameters:
  // consumerKey, consumerSecret, token, tokenSecret, realmId, useSandbox, debug, minorVersion, oauthVersion, refreshToken
  return new QuickBooks(
    clientId,
    clientSecret,
    settings.access_token,
    false, // tokenSecret not needed for OAuth2
    settings.company_id,
    settings.environment === 'sandbox',
    false, // disable debug logging
    70, // minorversion as number
    '2.0', // OAuth version
    settings.refresh_token || '',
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
    country?: string;
    display_name_override?: string;
  },
): Promise<string> {
  return new Promise((resolve, reject) => {
    // Skip if no email
    if (!parent.email) {
      reject(new Error('Parent email is required'));
      return;
    }

    // Search for existing customer by email
    // node-quickbooks - get all customers (up to 1000)
    qbClient.findCustomers(
      { limit: 1000 },
      (err: QuickBooksError | null, customers: QuickBooksQueryResponse) => {
        if (err) {
          console.error(
            'QuickBooks search error:',
            JSON.stringify(err, null, 2),
          );
          if (err.Fault?.Error) {
            console.error(
              'Error details:',
              JSON.stringify(err.Fault.Error, null, 2),
            );
          }
          reject(err);
          return;
        }

        // Check if we have customers
        if (customers?.QueryResponse?.Customer) {
          const allCustomers = customers.QueryResponse.Customer;

          // First, check for exact email match
          const existingCustomerByEmail = allCustomers.find(
            (c: QuickBooksCustomer) =>
              c.PrimaryEmailAddr?.Address === parent.email,
          );

          if (existingCustomerByEmail) {
            // Same email - this is the same customer, not a duplicate
            // Check if we need to update the billing address
            if (
              parent.street_address &&
              !existingCustomerByEmail.BillAddr?.Line1
            ) {
              console.log(
                `Updating billing address for existing customer ${existingCustomerByEmail.DisplayName}`,
              );

              // Update the customer with billing address
              const updatedCustomer = {
                ...existingCustomerByEmail,
                BillAddr: {
                  Line1: parent.street_address,
                  City: parent.city,
                  CountrySubDivisionCode: parent.state,
                  PostalCode: parent.zip_code,
                  Country: parent.country || 'Canada',
                },
                SyncToken: existingCustomerByEmail.SyncToken || '0',
              };

              qbClient.updateCustomer(
                updatedCustomer,
                (
                  updateErr: QuickBooksError | null,
                  updated: QuickBooksCustomer,
                ) => {
                  if (updateErr) {
                    console.error(
                      'Error updating customer address:',
                      updateErr,
                    );
                    // Still resolve with the ID even if update fails
                    resolve(existingCustomerByEmail.Id);
                  } else {
                    console.log(
                      `Successfully updated billing address for ${updated.DisplayName}`,
                    );
                    resolve(updated.Id);
                  }
                },
              );
              return;
            }

            // Customer exists with same email, no update needed
            resolve(existingCustomerByEmail.Id);
            return;
          }

          // No customer with this email, but check if there's one with the same name
          // This would be a true duplicate (same name, different email)
          const displayName =
            parent.display_name_override ||
            `${parent.first_name} ${parent.last_name}`;
          const existingCustomerByName = allCustomers.find(
            (c: QuickBooksCustomer) => c.DisplayName === displayName,
          );

          if (existingCustomerByName) {
            // This is a true duplicate - same name but different email
            // Let the creation fail with duplicate error
            console.log(
              `Found existing customer with same name but different email: ${displayName}`,
            );
          }
        }

        // Create new customer
        const customerData: Partial<QuickBooksCustomer> = {
          DisplayName:
            parent.display_name_override ||
            `${parent.first_name} ${parent.last_name}`,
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
            Country: parent.country || 'Canada',
          };
          console.log(
            `Creating customer ${customerData.DisplayName} with billing address:`,
            {
              street: parent.street_address,
              city: parent.city,
              state: parent.state,
              zip: parent.zip_code,
              country: parent.country || 'Canada',
            },
          );
        } else {
          console.log(
            `Creating customer ${customerData.DisplayName} without billing address`,
          );
        }

        qbClient.createCustomer(
          customerData,
          (createErr: QuickBooksError | null, customer: QuickBooksCustomer) => {
            if (createErr) {
              console.error(
                'QuickBooks create customer error:',
                JSON.stringify(createErr, null, 2),
              );
              if (createErr.Fault?.Error) {
                console.error(
                  'Error details:',
                  JSON.stringify(createErr.Fault.Error, null, 2),
                );
              }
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
