import { Money } from 'ts-money';

export const HST_RATE = 0.13;
export const MONTHLY_INVOICE_COUNT = 10;

export interface StudentPricing {
  priceUnits: number;
  requestedDoorToDoor: boolean;
  doorToDoorPricePerFamilyUnits: number | null;
  doorToDoorPricePerStudentUnits: number | null;
  routeOptionId: number;
}

export type InvoiceType = 'deposit' | 'monthly';

export interface InvoiceData {
  amountUnits: number;
  invoiceDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  invoiceType: InvoiceType;
}

/**
 * Calculates the total registration cost including HST.
 *
 * Pricing logic:
 * - Each student pays their route's base price
 * - Door-to-door per-family fee is charged once per route (first child only)
 * - Door-to-door per-student fee is charged for each child requesting d2d
 * - 13% HST is applied to the subtotal
 */
export function calculateRegistrationTotal(students: StudentPricing[]): Money {
  if (students.length === 0) {
    return new Money(0, 'CAD');
  }

  // Track which routes have had the per-family fee applied
  const routesWithFamilyFeeApplied = new Set<number>();

  let subtotal = new Money(0, 'CAD');

  for (const student of students) {
    // Add base price
    subtotal = subtotal.add(new Money(student.priceUnits, 'CAD'));

    // Add door-to-door fees if requested
    if (student.requestedDoorToDoor) {
      const isFirstOnRoute = !routesWithFamilyFeeApplied.has(
        student.routeOptionId,
      );
      routesWithFamilyFeeApplied.add(student.routeOptionId);

      // Per-family fee (only for first child on this route)
      if (isFirstOnRoute && student.doorToDoorPricePerFamilyUnits) {
        subtotal = subtotal.add(
          new Money(student.doorToDoorPricePerFamilyUnits, 'CAD'),
        );
      }

      // Per-student fee (for every child requesting d2d)
      if (student.doorToDoorPricePerStudentUnits) {
        subtotal = subtotal.add(
          new Money(student.doorToDoorPricePerStudentUnits, 'CAD'),
        );
      }
    }
  }

  // Apply HST
  const hstAmount = Math.round(subtotal.getAmount() * HST_RATE);
  const total = subtotal.add(new Money(hstAmount, 'CAD'));

  return total;
}

/**
 * Formats a date as YYYY-MM-DD string.
 */
function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Calculates the invoice schedule for a registration.
 *
 * Returns 11 invoices:
 * - 1 deposit invoice (dated current date)
 * - 10 monthly invoices (Sep 1 through Jun 1 of the school year)
 *
 * The deposit is calculated as depositPerChildUnits × studentCount.
 * The remaining balance is divided evenly across 10 monthly payments.
 * Rounding is handled so the last invoice gets any remainder.
 */
export function calculateInvoiceSchedule(
  schoolYear: number,
  totalAmount: Money,
  depositPerChildUnits: number,
  studentCount: number,
  currentDate: Date,
): InvoiceData[] {
  const invoices: InvoiceData[] = [];

  // Calculate deposit amount
  const depositAmount = new Money(depositPerChildUnits * studentCount, 'CAD');

  // Add deposit invoice (dated with current date)
  const depositDateStr = formatDate(currentDate);
  invoices.push({
    amountUnits: depositAmount.getAmount(),
    invoiceDate: depositDateStr,
    dueDate: depositDateStr,
    invoiceType: 'deposit',
  });

  // Calculate remaining balance after deposit
  const remaining = totalAmount.subtract(depositAmount);
  const remainingAmount = remaining.getAmount();

  // Handle case where deposit covers or exceeds total
  if (remainingAmount <= 0) {
    // Add 10 zero-amount invoices to maintain the schedule structure
    for (let i = 0; i < MONTHLY_INVOICE_COUNT; i++) {
      const invoiceDate = getMonthlyInvoiceDate(schoolYear, i);
      const dateStr = formatDate(invoiceDate);
      invoices.push({
        amountUnits: 0,
        invoiceDate: dateStr,
        dueDate: dateStr,
        invoiceType: 'monthly',
      });
    }
    return invoices;
  }

  // Calculate monthly payment (ceiling division for first 9, remainder for last)
  const baseMonthlyAmount = Math.floor(remainingAmount / MONTHLY_INVOICE_COUNT);
  const remainder = remainingAmount - baseMonthlyAmount * MONTHLY_INVOICE_COUNT;

  // Generate 10 monthly invoices
  for (let i = 0; i < MONTHLY_INVOICE_COUNT; i++) {
    const invoiceDate = getMonthlyInvoiceDate(schoolYear, i);
    const dateStr = formatDate(invoiceDate);

    // Last invoice gets any remainder to ensure totals match exactly
    const isLastInvoice = i === MONTHLY_INVOICE_COUNT - 1;
    const amount = isLastInvoice
      ? baseMonthlyAmount + remainder
      : baseMonthlyAmount;

    invoices.push({
      amountUnits: amount,
      invoiceDate: dateStr,
      dueDate: dateStr,
      invoiceType: 'monthly',
    });
  }

  return invoices;
}

/**
 * Returns the date for the Nth monthly invoice (0-indexed).
 * Schedule: Sep, Oct, Nov, Dec, Jan, Feb, Mar, Apr, May, Jun
 */
function getMonthlyInvoiceDate(schoolYear: number, index: number): Date {
  // Months: Sep(8), Oct(9), Nov(10), Dec(11), Jan(0), Feb(1), Mar(2), Apr(3), May(4), Jun(5)
  const monthOffsets = [8, 9, 10, 11, 0, 1, 2, 3, 4, 5];
  const month = monthOffsets[index];

  // Year: school year for Sep-Dec, school year + 1 for Jan-Jun
  const year = month >= 8 ? schoolYear : schoolYear + 1;

  return new Date(year, month, 1);
}

/**
 * Validates that the invoice amounts sum to the expected total.
 * Useful for testing and debugging.
 */
export function validateInvoiceTotal(
  invoices: InvoiceData[],
  expectedTotal: Money,
): boolean {
  const actualTotal = invoices.reduce((sum, inv) => sum + inv.amountUnits, 0);
  return actualTotal === expectedTotal.getAmount();
}
