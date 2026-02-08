import { SupabaseClient } from '@supabase/supabase-js';
import { Database } from '@/lib/supabase/database.types';
import {
  calculateInvoiceSchedule,
  calculateRegistrationTotal,
  StudentPricing,
} from './calculations';

type SupabaseClientType = SupabaseClient<Database>;

export interface GenerateInvoicesResult {
  success: boolean;
  invoiceCount: number;
  totalAmount: number;
  depositAmount: number;
}

/**
 * Generates invoices for a registration.
 *
 * Creates 11 invoices:
 * - 1 deposit invoice (dated current date)
 * - 10 monthly invoices (Sep 1 through Jun 1 of the school year)
 *
 * @param supabase - Supabase client with appropriate permissions
 * @param registrationFormId - The ID of the registration form
 * @returns Result containing success status and invoice details
 */
export async function generateInvoicesForRegistration(
  supabase: SupabaseClientType,
  registrationFormId: number,
): Promise<GenerateInvoicesResult> {
  // 0. Check if invoices already exist for this registration
  const { count: existingInvoiceCount, error: countError } = await supabase
    .from('invoices')
    .select('id', { count: 'exact', head: true })
    .eq('registration_form_id', registrationFormId);

  if (countError) {
    throw new Error(`Failed to check existing invoices: ${countError.message}`);
  }

  if (existingInvoiceCount && existingInvoiceCount > 0) {
    // Invoices already exist, skip generation
    return {
      success: true,
      invoiceCount: 0,
      totalAmount: 0,
      depositAmount: 0,
    };
  }

  // 1. Fetch registration form with school year
  const { data: registrationForm, error: registrationError } = await supabase
    .from('registration_forms')
    .select('id, school_year')
    .eq('id', registrationFormId)
    .single();

  if (registrationError || !registrationForm) {
    throw new Error(
      `Failed to fetch registration form: ${registrationError?.message ?? 'Not found'}`,
    );
  }

  // 2. Fetch students with their materialized pricing (student_route_options)
  const { data: students, error: studentsError } = await supabase
    .from('students')
    .select(
      `
      id,
      requested_door_to_door,
      student_route_options (
        price_units,
        door_to_door_price_per_family_units,
        door_to_door_price_per_student_units,
        route_option_id
      )
    `,
    )
    .eq('registration_form_id', registrationFormId);

  if (studentsError) {
    throw new Error(`Failed to fetch students: ${studentsError.message}`);
  }

  if (!students || students.length === 0) {
    throw new Error('No students found for registration');
  }

  // 3. Fetch school year deposit amount
  const { data: schoolYear, error: schoolYearError } = await supabase
    .from('school_years')
    .select('id, deposit_per_child_units')
    .eq('id', registrationForm.school_year)
    .single();

  if (schoolYearError || !schoolYear) {
    throw new Error(
      `Failed to fetch school year: ${schoolYearError?.message ?? 'Not found'}`,
    );
  }

  // 4. Transform students into StudentPricing format
  const studentPricings: StudentPricing[] = students.map((student) => {
    // student_route_options is a one-to-one relationship, so it's an object (not array)
    const sro = student.student_route_options;

    if (!sro) {
      throw new Error(
        `Student ${student.id} has no materialized pricing (student_route_options)`,
      );
    }

    // Handle the case where Supabase returns an array for one-to-one relationships
    const routeOption = Array.isArray(sro) ? sro[0] : sro;

    if (!routeOption) {
      throw new Error(
        `Student ${student.id} has no materialized pricing (student_route_options)`,
      );
    }

    return {
      priceUnits: routeOption.price_units,
      requestedDoorToDoor: student.requested_door_to_door ?? false,
      doorToDoorPricePerFamilyUnits:
        routeOption.door_to_door_price_per_family_units,
      doorToDoorPricePerStudentUnits:
        routeOption.door_to_door_price_per_student_units,
      routeOptionId: routeOption.route_option_id,
    };
  });

  // 5. Calculate total registration cost
  const totalAmount = calculateRegistrationTotal(studentPricings);

  // 6. Calculate invoice schedule
  const invoiceSchedule = calculateInvoiceSchedule(
    schoolYear.id,
    totalAmount,
    schoolYear.deposit_per_child_units,
    students.length,
    new Date(),
  );

  // 7. Insert invoices into database
  const invoicesToInsert = invoiceSchedule.map((invoice) => ({
    registration_form_id: registrationFormId,
    amount_units: invoice.amountUnits,
    amount_currency: 'CAD',
    invoice_date: invoice.invoiceDate,
    due_date: invoice.dueDate,
    invoice_type: invoice.invoiceType,
  }));

  const { error: insertError } = await supabase
    .from('invoices')
    .insert(invoicesToInsert);

  if (insertError) {
    throw new Error(`Failed to insert invoices: ${insertError.message}`);
  }

  return {
    success: true,
    invoiceCount: invoiceSchedule.length,
    totalAmount: totalAmount.getAmount(),
    depositAmount: invoiceSchedule[0].amountUnits,
  };
}
