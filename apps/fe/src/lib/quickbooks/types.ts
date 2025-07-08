// QuickBooks API Types

export interface QuickBooksCustomer {
  Id: string;
  DisplayName: string;
  GivenName?: string;
  FamilyName?: string;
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
}

export interface QuickBooksClient {
  findCustomers: (
    query: { query: string },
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
}
