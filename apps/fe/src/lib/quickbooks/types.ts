// QuickBooks API Types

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
}
