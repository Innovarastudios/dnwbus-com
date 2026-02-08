import { Money } from 'ts-money';
import { describe, expect, it } from 'vitest';
import {
  calculateInvoiceSchedule,
  calculateRegistrationTotal,
  StudentPricing,
  validateInvoiceTotal,
} from './calculations';

describe('calculateRegistrationTotal', () => {
  it('returns zero for empty students array', () => {
    const result = calculateRegistrationTotal([]);
    expect(result.getAmount()).toBe(0);
  });

  it('calculates total for single student without door-to-door', () => {
    const students: StudentPricing[] = [
      {
        priceUnits: 100000, // $1000
        requestedDoorToDoor: false,
        doorToDoorPricePerFamilyUnits: null,
        doorToDoorPricePerStudentUnits: null,
        routeOptionId: 1,
      },
    ];

    const result = calculateRegistrationTotal(students);

    // $1000 + 13% HST = $1130
    expect(result.getAmount()).toBe(113000);
  });

  it('calculates total for single student with door-to-door', () => {
    const students: StudentPricing[] = [
      {
        priceUnits: 100000, // $1000
        requestedDoorToDoor: true,
        doorToDoorPricePerFamilyUnits: 20000, // $200
        doorToDoorPricePerStudentUnits: 10000, // $100
        routeOptionId: 1,
      },
    ];

    const result = calculateRegistrationTotal(students);

    // $1000 + $200 (family) + $100 (student) = $1300 + 13% HST = $1469
    expect(result.getAmount()).toBe(146900);
  });

  it('calculates total for multiple students without door-to-door', () => {
    const students: StudentPricing[] = [
      {
        priceUnits: 100000,
        requestedDoorToDoor: false,
        doorToDoorPricePerFamilyUnits: null,
        doorToDoorPricePerStudentUnits: null,
        routeOptionId: 1,
      },
      {
        priceUnits: 100000,
        requestedDoorToDoor: false,
        doorToDoorPricePerFamilyUnits: null,
        doorToDoorPricePerStudentUnits: null,
        routeOptionId: 1,
      },
    ];

    const result = calculateRegistrationTotal(students);

    // $2000 + 13% HST = $2260
    expect(result.getAmount()).toBe(226000);
  });

  it('charges door-to-door per-family fee only once per route', () => {
    const students: StudentPricing[] = [
      {
        priceUnits: 100000,
        requestedDoorToDoor: true,
        doorToDoorPricePerFamilyUnits: 20000, // $200
        doorToDoorPricePerStudentUnits: 10000, // $100
        routeOptionId: 1,
      },
      {
        priceUnits: 100000,
        requestedDoorToDoor: true,
        doorToDoorPricePerFamilyUnits: 20000,
        doorToDoorPricePerStudentUnits: 10000,
        routeOptionId: 1, // Same route
      },
    ];

    const result = calculateRegistrationTotal(students);

    // $1000 + $1000 = $2000 (base)
    // + $200 (family fee once) + $100 + $100 (per-student for each) = $2400
    // + 13% HST = $2712
    expect(result.getAmount()).toBe(271200);
  });

  it('charges door-to-door per-family fee separately for different routes', () => {
    const students: StudentPricing[] = [
      {
        priceUnits: 100000,
        requestedDoorToDoor: true,
        doorToDoorPricePerFamilyUnits: 20000,
        doorToDoorPricePerStudentUnits: 10000,
        routeOptionId: 1,
      },
      {
        priceUnits: 100000,
        requestedDoorToDoor: true,
        doorToDoorPricePerFamilyUnits: 20000,
        doorToDoorPricePerStudentUnits: 10000,
        routeOptionId: 2, // Different route
      },
    ];

    const result = calculateRegistrationTotal(students);

    // $1000 + $1000 = $2000 (base)
    // + $200 + $200 (family fee for each route) + $100 + $100 (per-student) = $2600
    // + 13% HST = $2938
    expect(result.getAmount()).toBe(293800);
  });

  it('handles mixed door-to-door requests on same route', () => {
    const students: StudentPricing[] = [
      {
        priceUnits: 100000,
        requestedDoorToDoor: true,
        doorToDoorPricePerFamilyUnits: 20000,
        doorToDoorPricePerStudentUnits: 10000,
        routeOptionId: 1,
      },
      {
        priceUnits: 100000,
        requestedDoorToDoor: false, // Not requesting d2d
        doorToDoorPricePerFamilyUnits: 20000,
        doorToDoorPricePerStudentUnits: 10000,
        routeOptionId: 1,
      },
    ];

    const result = calculateRegistrationTotal(students);

    // $1000 + $1000 = $2000 (base)
    // + $200 (family) + $100 (student for first only) = $2300
    // + 13% HST = $2599
    expect(result.getAmount()).toBe(259900);
  });

  it('handles null door-to-door prices gracefully', () => {
    const students: StudentPricing[] = [
      {
        priceUnits: 100000,
        requestedDoorToDoor: true,
        doorToDoorPricePerFamilyUnits: null,
        doorToDoorPricePerStudentUnits: null,
        routeOptionId: 1,
      },
    ];

    const result = calculateRegistrationTotal(students);

    // $1000 + 13% HST = $1130 (no d2d fees since prices are null)
    expect(result.getAmount()).toBe(113000);
  });

  it('applies HST correctly with rounding', () => {
    const students: StudentPricing[] = [
      {
        priceUnits: 99999, // Odd amount to test rounding
        requestedDoorToDoor: false,
        doorToDoorPricePerFamilyUnits: null,
        doorToDoorPricePerStudentUnits: null,
        routeOptionId: 1,
      },
    ];

    const result = calculateRegistrationTotal(students);

    // $999.99 * 1.13 = $1129.9887 -> rounded to $1130.00 (113000 cents)
    // Actually: 99999 * 0.13 = 12999.87 -> Math.round = 13000
    // Total: 99999 + 13000 = 112999
    expect(result.getAmount()).toBe(112999);
  });
});

describe('calculateInvoiceSchedule', () => {
  const testDate = new Date(2024, 0, 15); // January 15, 2024

  it('generates 11 invoices', () => {
    const total = new Money(110000, 'CAD'); // $1100
    const depositPerChild = 10000; // $100
    const studentCount = 1;

    const invoices = calculateInvoiceSchedule(
      2024,
      total,
      depositPerChild,
      studentCount,
      testDate,
    );

    expect(invoices).toHaveLength(11);
  });

  it('sets deposit invoice type to deposit', () => {
    const total = new Money(110000, 'CAD');
    const depositPerChild = 10000;

    const invoices = calculateInvoiceSchedule(
      2024,
      total,
      depositPerChild,
      1,
      testDate,
    );

    expect(invoices[0].invoiceType).toBe('deposit');
  });

  it('sets monthly invoice types to monthly', () => {
    const total = new Money(110000, 'CAD');
    const depositPerChild = 10000;

    const invoices = calculateInvoiceSchedule(
      2024,
      total,
      depositPerChild,
      1,
      testDate,
    );

    const monthlyInvoices = invoices.slice(1);
    for (const invoice of monthlyInvoices) {
      expect(invoice.invoiceType).toBe('monthly');
    }
  });

  it('sets deposit invoice date to current date', () => {
    const total = new Money(110000, 'CAD');
    const depositPerChild = 10000;

    const invoices = calculateInvoiceSchedule(
      2024,
      total,
      depositPerChild,
      1,
      testDate,
    );

    expect(invoices[0].invoiceDate).toBe('2024-01-15');
    expect(invoices[0].dueDate).toBe('2024-01-15');
  });

  it('calculates deposit amount correctly', () => {
    const total = new Money(110000, 'CAD');
    const depositPerChild = 10000; // $100
    const studentCount = 3;

    const invoices = calculateInvoiceSchedule(
      2024,
      total,
      depositPerChild,
      studentCount,
      testDate,
    );

    // Deposit = $100 × 3 = $300
    expect(invoices[0].amountUnits).toBe(30000);
  });

  it('generates monthly invoices starting Sep 1 of school year', () => {
    const total = new Money(110000, 'CAD');
    const depositPerChild = 10000;

    const invoices = calculateInvoiceSchedule(
      2024,
      total,
      depositPerChild,
      1,
      testDate,
    );

    // First monthly invoice (index 1) should be Sep 1, 2024
    expect(invoices[1].invoiceDate).toBe('2024-09-01');
    expect(invoices[1].dueDate).toBe('2024-09-01');
  });

  it('handles year transition correctly (Dec -> Jan)', () => {
    const total = new Money(110000, 'CAD');
    const depositPerChild = 10000;

    const invoices = calculateInvoiceSchedule(
      2024,
      total,
      depositPerChild,
      1,
      testDate,
    );

    // December should be 2024
    expect(invoices[4].invoiceDate).toBe('2024-12-01');

    // January should be 2025
    expect(invoices[5].invoiceDate).toBe('2025-01-01');
  });

  it('generates all monthly dates correctly', () => {
    const total = new Money(110000, 'CAD');
    const depositPerChild = 10000;

    const invoices = calculateInvoiceSchedule(
      2024,
      total,
      depositPerChild,
      1,
      testDate,
    );

    const expectedDates = [
      '2024-01-15', // Deposit (current date)
      '2024-09-01', // Sep
      '2024-10-01', // Oct
      '2024-11-01', // Nov
      '2024-12-01', // Dec
      '2025-01-01', // Jan
      '2025-02-01', // Feb
      '2025-03-01', // Mar
      '2025-04-01', // Apr
      '2025-05-01', // May
      '2025-06-01', // Jun
    ];

    expect(invoices.map((i) => i.invoiceDate)).toEqual(expectedDates);
  });

  it('divides remaining balance evenly across monthly invoices', () => {
    const total = new Money(110000, 'CAD'); // $1100
    const depositPerChild = 10000; // $100
    const studentCount = 1;

    const invoices = calculateInvoiceSchedule(
      2024,
      total,
      depositPerChild,
      studentCount,
      testDate,
    );

    // Remaining = $1100 - $100 = $1000
    // Each monthly = $1000 / 10 = $100
    const monthlyInvoices = invoices.slice(1);
    for (const invoice of monthlyInvoices) {
      expect(invoice.amountUnits).toBe(10000);
    }
  });

  it('handles remainder correctly (last invoice gets extra)', () => {
    const total = new Money(110003, 'CAD'); // $1100.03 - not evenly divisible
    const depositPerChild = 10000; // $100
    const studentCount = 1;

    const invoices = calculateInvoiceSchedule(
      2024,
      total,
      depositPerChild,
      studentCount,
      testDate,
    );

    // Remaining = $1100.03 - $100 = $1000.03 = 100003 cents
    // Base monthly = floor(100003 / 10) = 10000 cents
    // Remainder = 100003 - (10000 * 10) = 3 cents
    // Last invoice = 10000 + 3 = 10003

    const monthlyInvoices = invoices.slice(1);
    const firstNineMonthly = monthlyInvoices.slice(0, 9);
    const lastMonthly = monthlyInvoices[9];

    for (const invoice of firstNineMonthly) {
      expect(invoice.amountUnits).toBe(10000);
    }
    expect(lastMonthly.amountUnits).toBe(10003);
  });

  it('ensures invoice total matches expected total', () => {
    const total = new Money(113000, 'CAD'); // $1130
    const depositPerChild = 10000; // $100
    const studentCount = 1;

    const invoices = calculateInvoiceSchedule(
      2024,
      total,
      depositPerChild,
      studentCount,
      testDate,
    );

    expect(validateInvoiceTotal(invoices, total)).toBe(true);
  });

  it('handles deposit exceeding total (zero monthly payments)', () => {
    const total = new Money(50000, 'CAD'); // $500
    const depositPerChild = 60000; // $600 per child (exceeds total)
    const studentCount = 1;

    const invoices = calculateInvoiceSchedule(
      2024,
      total,
      depositPerChild,
      studentCount,
      testDate,
    );

    // Deposit should still be calculated as $600
    expect(invoices[0].amountUnits).toBe(60000);

    // All monthly invoices should be $0
    const monthlyInvoices = invoices.slice(1);
    for (const invoice of monthlyInvoices) {
      expect(invoice.amountUnits).toBe(0);
    }
  });

  it('handles multiple students for deposit calculation', () => {
    const total = new Money(300000, 'CAD'); // $3000
    const depositPerChild = 20000; // $200
    const studentCount = 3;

    const invoices = calculateInvoiceSchedule(
      2024,
      total,
      depositPerChild,
      studentCount,
      testDate,
    );

    // Deposit = $200 × 3 = $600
    expect(invoices[0].amountUnits).toBe(60000);

    // Remaining = $3000 - $600 = $2400
    // Monthly = $2400 / 10 = $240
    const monthlyInvoices = invoices.slice(1);
    for (const invoice of monthlyInvoices) {
      expect(invoice.amountUnits).toBe(24000);
    }
  });
});

describe('validateInvoiceTotal', () => {
  it('returns true when totals match', () => {
    const invoices = [
      {
        amountUnits: 10000,
        invoiceDate: '2024-01-01',
        dueDate: '2024-01-01',
        invoiceType: 'deposit' as const,
      },
      {
        amountUnits: 10000,
        invoiceDate: '2024-09-01',
        dueDate: '2024-09-01',
        invoiceType: 'monthly' as const,
      },
    ];
    const expectedTotal = new Money(20000, 'CAD');

    expect(validateInvoiceTotal(invoices, expectedTotal)).toBe(true);
  });

  it('returns false when totals do not match', () => {
    const invoices = [
      {
        amountUnits: 10000,
        invoiceDate: '2024-01-01',
        dueDate: '2024-01-01',
        invoiceType: 'deposit' as const,
      },
      {
        amountUnits: 10000,
        invoiceDate: '2024-09-01',
        dueDate: '2024-09-01',
        invoiceType: 'monthly' as const,
      },
    ];
    const expectedTotal = new Money(25000, 'CAD');

    expect(validateInvoiceTotal(invoices, expectedTotal)).toBe(false);
  });
});
