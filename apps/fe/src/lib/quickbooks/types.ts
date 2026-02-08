// QuickBooks API Types

// Invoice Types
export interface QuickBooksInvoiceLine {
  Id?: string;
  LineNum?: number;
  Description?: string;
  Amount: number;
  DetailType: 'SalesItemLineDetail';
  SalesItemLineDetail: {
    ItemRef?: { value: string; name?: string };
    Qty?: number;
    UnitPrice?: number;
  };
}

export interface QuickBooksInvoice {
  Id?: string;
  SyncToken?: string;
  DocNumber?: string;
  TxnDate?: string;
  DueDate?: string;
  CustomerRef: { value: string; name?: string };
  Line: QuickBooksInvoiceLine[];
  CurrencyRef?: { value: string };
  TotalAmt?: number;
  Balance?: number;
}

// Customer Types
export interface QuickBooksCustomer {
  Id: string;
  DisplayName: string;
  GivenName?: string;
  FamilyName?: string;
  SyncToken?: string;
  PrimaryEmailAddr?: {
    Address: string;
  };
  PrimaryPhone?: {
    FreeFormNumber: string;
  };
  BillAddr?: {
    Line1?: string;
    City?: string;
    CountrySubDivisionCode?: string;
    PostalCode?: string;
    Country?: string;
  };
  MetaData?: {
    CreateTime?: string;
    LastUpdatedTime?: string;
  };
}

export interface QuickBooksQueryResponse {
  QueryResponse?: {
    Customer?: QuickBooksCustomer[];
  };
}

export interface QuickBooksError {
  message?: string;
  detail?: string;
  code?: string;
  Fault?: {
    Error?: Array<{
      Message?: string;
      Detail?: string;
      code?: string;
      element?: string;
    }>;
    type?: string;
  };
  time?: string;
}

export interface QuickBooksClient {
  findCustomers: (
    filters:
      | Record<string, unknown>
      | Array<{ field: string; value: string; operator: string }>,
    callback: (
      err: QuickBooksError | null,
      response: QuickBooksQueryResponse,
    ) => void,
  ) => void;

  createCustomer: (
    customerData: Partial<QuickBooksCustomer>,
    callback: (
      err: QuickBooksError | null,
      customer: QuickBooksCustomer,
    ) => void,
  ) => void;

  updateCustomer: (
    customerData: QuickBooksCustomer,
    callback: (
      err: QuickBooksError | null,
      customer: QuickBooksCustomer,
    ) => void,
  ) => void;

  createInvoice: (
    invoiceData: QuickBooksInvoice,
    callback: (err: QuickBooksError | null, invoice: QuickBooksInvoice) => void,
  ) => void;
}
