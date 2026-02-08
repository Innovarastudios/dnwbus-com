import { describe, expect, it, vi } from 'vitest';
import {
  formatInvoiceDescription,
  syncInvoiceToQuickBooks,
  type InvoiceData,
  type MonthlyInvoicePosition,
  type ProfileData,
  type RegistrationData,
  type SyncInvoiceDependencies,
} from './invoiceSync';

describe('formatInvoiceDescription', () => {
  it('formats deposit invoice description', () => {
    const result = formatInvoiceDescription('2024-2025', 'deposit');

    expect(result).toBe('Bus Service 2024-2025 - Deposit');
  });

  it('formats first monthly invoice description', () => {
    const position: MonthlyInvoicePosition = {
      position: 1,
      total: 10,
    };

    const result = formatInvoiceDescription('2024-2025', 'monthly', position);

    expect(result).toBe('Bus Service 2024-2025 - Part 1 of 10');
  });

  it('formats middle monthly invoice description', () => {
    const position: MonthlyInvoicePosition = {
      position: 5,
      total: 10,
    };

    const result = formatInvoiceDescription('2024-2025', 'monthly', position);

    expect(result).toBe('Bus Service 2024-2025 - Part 5 of 10');
  });

  it('formats last monthly invoice description', () => {
    const position: MonthlyInvoicePosition = {
      position: 10,
      total: 10,
    };

    const result = formatInvoiceDescription('2024-2025', 'monthly', position);

    expect(result).toBe('Bus Service 2024-2025 - Part 10 of 10');
  });

  it('works with different school year', () => {
    const position: MonthlyInvoicePosition = {
      position: 3,
      total: 10,
    };

    const result = formatInvoiceDescription('2025-2026', 'monthly', position);

    expect(result).toBe('Bus Service 2025-2026 - Part 3 of 10');
  });

  it('throws error when monthly invoice has no position', () => {
    expect(() => formatInvoiceDescription('2024-2025', 'monthly')).toThrow(
      'monthlyPosition is required for monthly invoices',
    );
  });
});

describe('syncInvoiceToQuickBooks', () => {
  // Helper to create mock dependencies
  function createMockDeps(
    overrides: Partial<SyncInvoiceDependencies> = {},
  ): SyncInvoiceDependencies {
    const defaultInvoice: InvoiceData = {
      id: 1,
      amount_units: 100000, // $1000.00
      amount_currency: 'CAD',
      invoice_date: '2024-09-01',
      due_date: '2024-09-01',
      quickbooks_invoice_id: null,
      registration_form_id: 100,
      invoice_type: 'monthly',
    };

    const defaultRegistration: RegistrationData = {
      user_id: 'user-123',
      school_year: 2024,
    };

    const defaultProfile: ProfileData = {
      quickbooks_customer_id: 'qb-customer-456',
      first_name: 'John',
      last_name: 'Doe',
    };

    const defaultPosition: MonthlyInvoicePosition = {
      position: 1,
      total: 10,
    };

    return {
      getInvoice: vi.fn().mockResolvedValue(defaultInvoice),
      getRegistrationForInvoice: vi.fn().mockResolvedValue(defaultRegistration),
      getProfile: vi.fn().mockResolvedValue(defaultProfile),
      getMonthlyInvoicePosition: vi.fn().mockResolvedValue(defaultPosition),
      getSchoolYearLabel: vi.fn().mockResolvedValue('2024-2025'),
      createQuickBooksInvoice: vi.fn().mockResolvedValue({
        Id: 'qb-invoice-789',
        SyncToken: '1',
      }),
      updateInvoiceWithQuickBooksId: vi.fn().mockResolvedValue(undefined),
      ...overrides,
    };
  }

  it('returns error when invoice not found', async () => {
    const deps = createMockDeps({
      getInvoice: vi.fn().mockResolvedValue(null),
    });

    const result = await syncInvoiceToQuickBooks(1, deps);

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe('INVOICE_NOT_FOUND');
    expect(result.error).toContain('Invoice 1 not found');
  });

  it('returns error when invoice already linked to QuickBooks', async () => {
    const deps = createMockDeps({
      getInvoice: vi.fn().mockResolvedValue({
        id: 1,
        amount_units: 100000,
        amount_currency: 'CAD',
        invoice_date: '2024-09-01',
        due_date: '2024-09-01',
        quickbooks_invoice_id: 'existing-qb-id',
        registration_form_id: 100,
        invoice_type: 'monthly',
      }),
    });

    const result = await syncInvoiceToQuickBooks(1, deps);

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe('ALREADY_LINKED');
    expect(result.error).toContain('already linked');
    expect(result.error).toContain('existing-qb-id');
  });

  it('returns error when registration not found', async () => {
    const deps = createMockDeps({
      getRegistrationForInvoice: vi.fn().mockResolvedValue(null),
    });

    const result = await syncInvoiceToQuickBooks(1, deps);

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe('REGISTRATION_NOT_FOUND');
    expect(result.error).toContain('Registration form');
  });

  it('returns error when profile not found', async () => {
    const deps = createMockDeps({
      getProfile: vi.fn().mockResolvedValue(null),
    });

    const result = await syncInvoiceToQuickBooks(1, deps);

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe('PROFILE_NOT_FOUND');
    expect(result.error).toContain('Profile');
  });

  it('returns error when profile has no QuickBooks customer ID', async () => {
    const deps = createMockDeps({
      getProfile: vi.fn().mockResolvedValue({
        quickbooks_customer_id: null,
        first_name: 'John',
        last_name: 'Doe',
      }),
    });

    const result = await syncInvoiceToQuickBooks(1, deps);

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe('CUSTOMER_NOT_SYNCED');
    expect(result.error).toContain('not synced with QuickBooks');
    expect(result.error).toContain('John Doe');
  });

  it('successfully creates invoice and returns QB IDs', async () => {
    const deps = createMockDeps();

    const result = await syncInvoiceToQuickBooks(1, deps);

    expect(result.success).toBe(true);
    expect(result.quickbooksInvoiceId).toBe('qb-invoice-789');
    expect(result.syncToken).toBe('1');
    expect(result.error).toBeUndefined();
    expect(result.errorCode).toBeUndefined();
  });

  it('calls createQuickBooksInvoice with correct payload for monthly invoice', async () => {
    const createQuickBooksInvoice = vi.fn().mockResolvedValue({
      Id: 'qb-invoice-789',
      SyncToken: '1',
    });
    const deps = createMockDeps({ createQuickBooksInvoice });

    await syncInvoiceToQuickBooks(1, deps);

    expect(createQuickBooksInvoice).toHaveBeenCalledWith({
      CustomerRef: {
        value: 'qb-customer-456',
        name: 'John Doe',
      },
      TxnDate: '2024-09-01',
      DueDate: '2024-09-01',
      CurrencyRef: { value: 'CAD' },
      Line: [
        {
          Amount: 1000, // $1000.00 from 100000 cents
          Description: 'Bus Service 2024-2025 - Part 1 of 10',
          DetailType: 'SalesItemLineDetail',
          SalesItemLineDetail: {
            Qty: 1,
            UnitPrice: 1000,
          },
        },
      ],
    });
  });

  it('uses deposit description for deposit invoice', async () => {
    const createQuickBooksInvoice = vi.fn().mockResolvedValue({
      Id: 'qb-invoice-789',
      SyncToken: '1',
    });
    const deps = createMockDeps({
      createQuickBooksInvoice,
      getInvoice: vi.fn().mockResolvedValue({
        id: 1,
        amount_units: 100000,
        amount_currency: 'CAD',
        invoice_date: '2024-01-15',
        due_date: '2024-01-15',
        quickbooks_invoice_id: null,
        registration_form_id: 100,
        invoice_type: 'deposit',
      }),
    });

    await syncInvoiceToQuickBooks(1, deps);

    expect(createQuickBooksInvoice).toHaveBeenCalledWith(
      expect.objectContaining({
        Line: [
          expect.objectContaining({
            Description: 'Bus Service 2024-2025 - Deposit',
          }),
        ],
      }),
    );
  });

  it('does not call getMonthlyInvoicePosition for deposit invoices', async () => {
    const getMonthlyInvoicePosition = vi.fn().mockResolvedValue({
      position: 1,
      total: 10,
    });
    const deps = createMockDeps({
      getMonthlyInvoicePosition,
      getInvoice: vi.fn().mockResolvedValue({
        id: 1,
        amount_units: 100000,
        amount_currency: 'CAD',
        invoice_date: '2024-01-15',
        due_date: '2024-01-15',
        quickbooks_invoice_id: null,
        registration_form_id: 100,
        invoice_type: 'deposit',
      }),
    });

    await syncInvoiceToQuickBooks(1, deps);

    expect(getMonthlyInvoicePosition).not.toHaveBeenCalled();
  });

  it('calls updateInvoiceWithQuickBooksId after successful creation', async () => {
    const updateInvoiceWithQuickBooksId = vi.fn().mockResolvedValue(undefined);
    const deps = createMockDeps({ updateInvoiceWithQuickBooksId });

    await syncInvoiceToQuickBooks(1, deps);

    expect(updateInvoiceWithQuickBooksId).toHaveBeenCalledWith(
      1,
      'qb-invoice-789',
      '1',
    );
  });

  it('handles QuickBooks API errors gracefully', async () => {
    const deps = createMockDeps({
      createQuickBooksInvoice: vi
        .fn()
        .mockRejectedValue(new Error('Rate limit exceeded')),
    });

    const result = await syncInvoiceToQuickBooks(1, deps);

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe('QB_ERROR');
    expect(result.error).toContain('Failed to create QuickBooks invoice');
    expect(result.error).toContain('Rate limit exceeded');
  });

  it('converts amount from cents to dollars correctly', async () => {
    const createQuickBooksInvoice = vi.fn().mockResolvedValue({
      Id: 'qb-invoice-789',
      SyncToken: '1',
    });
    const deps = createMockDeps({
      createQuickBooksInvoice,
      getInvoice: vi.fn().mockResolvedValue({
        id: 1,
        amount_units: 12345, // $123.45
        amount_currency: 'CAD',
        invoice_date: '2024-09-01',
        due_date: '2024-09-01',
        quickbooks_invoice_id: null,
        registration_form_id: 100,
        invoice_type: 'monthly',
      }),
    });

    await syncInvoiceToQuickBooks(1, deps);

    expect(createQuickBooksInvoice).toHaveBeenCalledWith(
      expect.objectContaining({
        Line: [
          expect.objectContaining({
            Amount: 123.45,
            SalesItemLineDetail: expect.objectContaining({
              UnitPrice: 123.45,
            }),
          }),
        ],
      }),
    );
  });

  it('does not call updateInvoiceWithQuickBooksId on QB error', async () => {
    const updateInvoiceWithQuickBooksId = vi.fn().mockResolvedValue(undefined);
    const deps = createMockDeps({
      updateInvoiceWithQuickBooksId,
      createQuickBooksInvoice: vi
        .fn()
        .mockRejectedValue(new Error('API Error')),
    });

    await syncInvoiceToQuickBooks(1, deps);

    expect(updateInvoiceWithQuickBooksId).not.toHaveBeenCalled();
  });
});
