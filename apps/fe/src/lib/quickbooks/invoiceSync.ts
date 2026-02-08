import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/database.types';
import type {
  QuickBooksClient,
  QuickBooksError,
  QuickBooksInvoice,
} from './types';

// Result types
export interface SyncInvoiceResult {
  success: boolean;
  quickbooksInvoiceId?: string;
  syncToken?: string;
  error?: string;
  errorCode?:
    | 'ALREADY_LINKED'
    | 'CUSTOMER_NOT_SYNCED'
    | 'INVOICE_NOT_FOUND'
    | 'REGISTRATION_NOT_FOUND'
    | 'PROFILE_NOT_FOUND'
    | 'QB_ERROR';
}

// Invoice type
export type InvoiceType = 'deposit' | 'monthly';

// Data types
export interface InvoiceData {
  id: number;
  amount_units: number;
  amount_currency: string;
  invoice_date: string;
  due_date: string;
  quickbooks_invoice_id: string | null;
  registration_form_id: number;
  invoice_type: InvoiceType;
}

export interface RegistrationData {
  user_id: string;
  school_year: number;
}

export interface ProfileData {
  quickbooks_customer_id: string | null;
  first_name: string;
  last_name: string;
}

export interface MonthlyInvoicePosition {
  position: number; // 1-based position (1-10 for monthly invoices)
  total: number; // Total monthly invoices (typically 10)
}

// Dependencies interface for testability
export interface SyncInvoiceDependencies {
  getInvoice: (invoiceId: number) => Promise<InvoiceData | null>;
  getRegistrationForInvoice: (
    registrationFormId: number,
  ) => Promise<RegistrationData | null>;
  getProfile: (userId: string) => Promise<ProfileData | null>;
  getMonthlyInvoicePosition: (
    invoiceId: number,
    registrationFormId: number,
  ) => Promise<MonthlyInvoicePosition>;
  getSchoolYearLabel: (schoolYearId: number) => Promise<string>;
  createQuickBooksInvoice: (
    invoice: QuickBooksInvoice,
  ) => Promise<{ Id: string; SyncToken: string }>;
  updateInvoiceWithQuickBooksId: (
    invoiceId: number,
    qbInvoiceId: string,
    syncToken: string,
  ) => Promise<void>;
}

/**
 * Formats the invoice description for QuickBooks.
 * @param schoolYearLabel - e.g., "2024-2025"
 * @param invoiceType - 'deposit' or 'monthly'
 * @param monthlyPosition - Position info for monthly invoices (required if invoiceType is 'monthly')
 * @returns Description string like "Bus Service 2024-2025 - Deposit" or "Bus Service 2024-2025 - Part 3 of 10"
 */
export function formatInvoiceDescription(
  schoolYearLabel: string,
  invoiceType: InvoiceType,
  monthlyPosition?: MonthlyInvoicePosition,
): string {
  if (invoiceType === 'deposit') {
    return `Bus Service ${schoolYearLabel} - Deposit`;
  }
  if (!monthlyPosition) {
    throw new Error('monthlyPosition is required for monthly invoices');
  }
  return `Bus Service ${schoolYearLabel} - Part ${monthlyPosition.position} of ${monthlyPosition.total}`;
}

/**
 * Converts amount from cents to dollars.
 */
function centsToAmount(cents: number): number {
  return cents / 100;
}

/**
 * Syncs a local invoice to QuickBooks.
 *
 * @param invoiceId - The ID of the invoice to sync
 * @param deps - Dependencies for database and API access
 * @returns Result with success status and QuickBooks IDs, or error details
 */
export async function syncInvoiceToQuickBooks(
  invoiceId: number,
  deps: SyncInvoiceDependencies,
): Promise<SyncInvoiceResult> {
  // 1. Fetch invoice and validate not already linked
  const invoice = await deps.getInvoice(invoiceId);

  if (!invoice) {
    return {
      success: false,
      error: `Invoice ${invoiceId} not found`,
      errorCode: 'INVOICE_NOT_FOUND',
    };
  }

  if (invoice.quickbooks_invoice_id) {
    return {
      success: false,
      error: `Invoice ${invoiceId} is already linked to QuickBooks invoice ${invoice.quickbooks_invoice_id}`,
      errorCode: 'ALREADY_LINKED',
    };
  }

  // 2. Fetch registration to get profile_id and school_year
  const registration = await deps.getRegistrationForInvoice(
    invoice.registration_form_id,
  );

  if (!registration) {
    return {
      success: false,
      error: `Registration form ${invoice.registration_form_id} not found`,
      errorCode: 'REGISTRATION_NOT_FOUND',
    };
  }

  // 3. Fetch profile and validate QuickBooks customer exists
  const profile = await deps.getProfile(registration.user_id);

  if (!profile) {
    return {
      success: false,
      error: `Profile ${registration.user_id} not found`,
      errorCode: 'PROFILE_NOT_FOUND',
    };
  }

  if (!profile.quickbooks_customer_id) {
    return {
      success: false,
      error: `Profile ${registration.user_id} (${profile.first_name} ${profile.last_name}) is not synced with QuickBooks`,
      errorCode: 'CUSTOMER_NOT_SYNCED',
    };
  }

  // 4. Get monthly position if needed (only for monthly invoices)
  let monthlyPosition: MonthlyInvoicePosition | undefined;
  if (invoice.invoice_type === 'monthly') {
    monthlyPosition = await deps.getMonthlyInvoicePosition(
      invoiceId,
      invoice.registration_form_id,
    );
  }

  // 5. Get school year label for description
  const schoolYearLabel = await deps.getSchoolYearLabel(
    registration.school_year,
  );

  // 6. Build QuickBooks invoice payload
  const description = formatInvoiceDescription(
    schoolYearLabel,
    invoice.invoice_type,
    monthlyPosition,
  );
  const amount = centsToAmount(invoice.amount_units);

  const qbInvoice: QuickBooksInvoice = {
    CustomerRef: {
      value: profile.quickbooks_customer_id,
      name: `${profile.first_name} ${profile.last_name}`,
    },
    TxnDate: invoice.invoice_date,
    DueDate: invoice.due_date,
    CurrencyRef: { value: invoice.amount_currency },
    Line: [
      {
        Amount: amount,
        Description: description,
        DetailType: 'SalesItemLineDetail',
        SalesItemLineDetail: {
          Qty: 1,
          UnitPrice: amount,
        },
      },
    ],
  };

  // 7. Create invoice in QuickBooks
  let qbResult: { Id: string; SyncToken: string };
  try {
    qbResult = await deps.createQuickBooksInvoice(qbInvoice);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown QuickBooks error';
    return {
      success: false,
      error: `Failed to create QuickBooks invoice: ${message}`,
      errorCode: 'QB_ERROR',
    };
  }

  // 8. Update local invoice with QB IDs
  await deps.updateInvoiceWithQuickBooksId(
    invoiceId,
    qbResult.Id,
    qbResult.SyncToken,
  );

  return {
    success: true,
    quickbooksInvoiceId: qbResult.Id,
    syncToken: qbResult.SyncToken,
  };
}

/**
 * Creates SyncInvoiceDependencies from Supabase client and QuickBooks client.
 * This is the production adapter that bridges the pure sync function to real services.
 */
export function createSyncInvoiceDependencies(
  supabase: SupabaseClient<Database>,
  qbClient: QuickBooksClient,
): SyncInvoiceDependencies {
  return {
    async getInvoice(invoiceId: number): Promise<InvoiceData | null> {
      const { data, error } = await supabase
        .from('invoices')
        .select(
          'id, amount_units, amount_currency, invoice_date, due_date, quickbooks_invoice_id, registration_form_id, invoice_type',
        )
        .eq('id', invoiceId)
        .single();

      if (error || !data) {
        return null;
      }

      return data as InvoiceData;
    },

    async getRegistrationForInvoice(
      registrationFormId: number,
    ): Promise<RegistrationData | null> {
      const { data, error } = await supabase
        .from('registration_forms')
        .select('user_id, school_year')
        .eq('id', registrationFormId)
        .single();

      if (error || !data) {
        return null;
      }

      return data;
    },

    async getProfile(userId: string): Promise<ProfileData | null> {
      const { data, error } = await supabase
        .from('profiles')
        .select('quickbooks_customer_id, first_name, last_name')
        .eq('id', userId)
        .single();

      if (error || !data) {
        return null;
      }

      return data;
    },

    async getMonthlyInvoicePosition(
      invoiceId: number,
      registrationFormId: number,
    ): Promise<MonthlyInvoicePosition> {
      // Get all monthly invoices for this registration, ordered by invoice_date
      const { data: invoices } = await supabase
        .from('invoices')
        .select('id, invoice_date')
        .eq('registration_form_id', registrationFormId)
        .eq('invoice_type', 'monthly')
        .order('invoice_date', { ascending: true });

      if (!invoices || invoices.length === 0) {
        return { position: 1, total: 10 };
      }

      // Find the index of this invoice among monthly invoices
      const index = invoices.findIndex((inv) => inv.id === invoiceId);

      // Position is 1-based for display
      return {
        position: index + 1,
        total: invoices.length,
      };
    },

    async getSchoolYearLabel(schoolYearId: number): Promise<string> {
      // School year ID is the starting year (e.g., 2024 for 2024-2025)
      return `${schoolYearId}-${schoolYearId + 1}`;
    },

    async createQuickBooksInvoice(
      invoice: QuickBooksInvoice,
    ): Promise<{ Id: string; SyncToken: string }> {
      return new Promise((resolve, reject) => {
        qbClient.createInvoice(
          invoice,
          (err: QuickBooksError | null, result: QuickBooksInvoice) => {
            if (err) {
              const message =
                err.Fault?.Error?.[0]?.Message ||
                err.message ||
                'Unknown error';
              reject(new Error(message));
            } else {
              resolve({
                Id: result.Id!,
                SyncToken: result.SyncToken || '0',
              });
            }
          },
        );
      });
    },

    async updateInvoiceWithQuickBooksId(
      invoiceId: number,
      qbInvoiceId: string,
      syncToken: string,
    ): Promise<void> {
      const { error } = await supabase
        .from('invoices')
        .update({
          quickbooks_invoice_id: qbInvoiceId,
          quickbooks_sync_token: syncToken,
          updated_at: new Date().toISOString(),
        })
        .eq('id', invoiceId);

      if (error) {
        throw new Error(`Failed to update invoice: ${error.message}`);
      }
    },
  };
}
