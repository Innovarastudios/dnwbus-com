import { SupabaseClient } from '@supabase/supabase-js';
import {
  RegistrationFormDto,
  RegistrationFormPersistenceService,
  StudentDto,
  StudentRouteOptionDto,
} from '../interfaces';

const KEY_TO_DB_COLUMN = {
  id: 'id',
  userId: 'user_id',
  schoolYear: 'school_year',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  submittedAt: 'submitted_at',
  termsAcceptedAt: 'terms_accepted_at',
  paymentPolicyAcceptedAt: 'payment_policy_accepted_at',
};

const DB_KEYS = Object.values(KEY_TO_DB_COLUMN);

const STUDENT_KEY_TO_DB_COLUMN = {
  id: 'id',
  registrationFormId: 'registration_form_id',
  name: 'name',
  age: 'age',
  grade: 'grade',
  schoolId: 'school_id',
  routeOptionId: 'route_option_id',
  requestedDoorToDoor: 'requested_door_to_door',
};

const STUDENT_DB_KEYS = Object.values(STUDENT_KEY_TO_DB_COLUMN);

const STUDENT_ROUTE_OPTION_KEY_TO_DB_COLUMN = {
  id: 'id',
  studentId: 'student_id',
  routeOptionId: 'route_option_id',
  name: 'name',
  priceUnits: 'price_units',
  priceCurrency: 'price_currency',
  isDoorToDoorOffered: 'is_door_to_door_offered',
  doorToDoorPricePerFamilyUnits: 'door_to_door_price_per_family_units',
  doorToDoorPricePerStudentUnits: 'door_to_door_price_per_student_units',
  createdAt: 'created_at',
};

export class SupabaseRegistrationFormPersistenceService
  implements RegistrationFormPersistenceService
{
  constructor(private readonly supabase: SupabaseClient) {}

  private fromRow(row: Record<string, unknown>): RegistrationFormDto {
    const result: Record<string, unknown> = {};
    for (const [key, dbKey] of Object.entries(KEY_TO_DB_COLUMN)) {
      result[key] = row[dbKey];
    }
    return result as unknown as RegistrationFormDto;
  }

  private toRow(
    registrationForm: Partial<RegistrationFormDto>,
  ): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    for (const [key, dbKey] of Object.entries(KEY_TO_DB_COLUMN)) {
      const value = registrationForm[key as keyof RegistrationFormDto];
      if (value !== undefined) {
        result[dbKey] = value;
      }
    }
    return result;
  }

  private async loadPreferredStops(
    studentId: number,
  ): Promise<Record<number, number>> {
    const { data } = await this.supabase
      .from('student_preferred_stops')
      .select('route_run_id, stop_id')
      .eq('student_id', studentId);

    const result: Record<number, number> = {};
    (data || []).forEach((ps: any) => {
      result[ps.route_run_id] = ps.stop_id;
    });
    return result;
  }

  async persistPreferredStops(
    studentId: number,
    preferredStops?: Record<number, number>,
  ): Promise<void> {
    // Delete existing preferred stops
    await this.supabase
      .from('student_preferred_stops')
      .delete()
      .eq('student_id', studentId);

    // Insert new preferred stops if any
    if (preferredStops && Object.keys(preferredStops).length > 0) {
      const inserts = Object.entries(preferredStops).map(
        ([routeRunId, stopId]) => ({
          student_id: studentId,
          route_run_id: parseInt(routeRunId),
          stop_id: stopId,
        }),
      );

      await this.supabase.from('student_preferred_stops').insert(inserts);
    }
  }

  private async fromStudentRow(
    row: Record<string, unknown>,
  ): Promise<StudentDto> {
    const result: Record<string, unknown> = {};
    for (const [key, dbKey] of Object.entries(STUDENT_KEY_TO_DB_COLUMN)) {
      result[key] = row[dbKey];
    }

    // Load preferred stops
    result.preferredStops = await this.loadPreferredStops(row.id as number);

    return result as unknown as StudentDto;
  }

  async getRegistrationFormById(id: number): Promise<RegistrationFormDto> {
    const { data, error } = await this.supabase
      .from('registration_forms')
      .select(DB_KEYS.join(', '))
      .eq('id', id)
      .single();

    if (error) {
      throw error;
    }

    if (!data) {
      throw new Error(`Registration form with id ${id} not found`);
    }

    return this.fromRow(data as unknown as Record<string, unknown>);
  }

  async getRegistrationFormsByUserId(
    userId: string,
  ): Promise<RegistrationFormDto[]> {
    const { data, error } = await this.supabase
      .from('registration_forms')
      .select(DB_KEYS.join(', '))
      .eq('user_id', userId);

    if (error) {
      throw error;
    }

    return (
      data?.map((row) =>
        this.fromRow(row as unknown as Record<string, unknown>),
      ) ?? []
    );
  }
  async createRegistrationForm(
    userId: string,
    schoolYear: number,
  ): Promise<RegistrationFormDto> {
    const { data, error } = await this.supabase
      .from('registration_forms')
      .insert({
        user_id: userId,
        school_year: schoolYear,
      })
      .select(DB_KEYS.join(', '))
      .single();

    if (error) {
      throw error;
    }

    if (!data) {
      throw new Error('Failed to create registration form');
    }

    return this.fromRow(data as unknown as Record<string, unknown>);
  }
  async updateRegistrationForm(
    id: number,
    registrationForm: Omit<
      RegistrationFormDto,
      'id' | 'createdAt' | 'updatedAt'
    >,
  ): Promise<RegistrationFormDto> {
    const { data, error } = await this.supabase
      .from('registration_forms')
      .update(this.toRow(registrationForm))
      .eq('id', id)
      .select(DB_KEYS.join(', '))
      .single();

    if (error) {
      throw error;
    }

    if (!data) {
      throw new Error(`Registration form with id ${id} not found`);
    }

    return this.fromRow(data as unknown as Record<string, unknown>);
  }
  async deleteRegistrationForm(id: number): Promise<void> {
    const { error } = await this.supabase
      .from('registration_forms')
      .delete()
      .eq('id', id);

    if (error) {
      throw error;
    }
  }
  async getStudentsByRegistrationFormId(
    registrationFormId: number,
  ): Promise<StudentDto[]> {
    const { data, error } = await this.supabase
      .from('students')
      .select(STUDENT_DB_KEYS.join(', '))
      .eq('registration_form_id', registrationFormId);

    if (error) {
      throw error;
    }

    if (!data) {
      return [];
    }

    return Promise.all(
      data.map((row) =>
        this.fromStudentRow(row as unknown as Record<string, unknown>),
      ),
    );
  }

  async getStudentById(id: number): Promise<StudentDto> {
    const { data, error } = await this.supabase
      .from('students')
      .select(STUDENT_DB_KEYS.join(', '))
      .eq('id', id)
      .single();

    if (error) {
      throw error;
    }

    if (!data) {
      throw new Error(`Student with id ${id} not found`);
    }

    return await this.fromStudentRow(
      data as unknown as Record<string, unknown>,
    );
  }

  async createStudentForRegistrationForm(
    registrationFormId: number,
    student: Omit<StudentDto, 'id' | 'registrationFormId'>,
  ): Promise<StudentDto> {
    const { data, error } = await this.supabase
      .from('students')
      .insert({
        registration_form_id: registrationFormId,
        name: student.name,
        age: student.age,
        grade: student.grade,
        school_id: student.schoolId,
        route_option_id: student.routeOptionId,
        requested_door_to_door: student.requestedDoorToDoor,
      })
      .select(STUDENT_DB_KEYS.join(', '))
      .single();

    if (error) {
      throw error;
    }

    if (!data) {
      throw new Error('Failed to create student');
    }

    const createdStudent = await this.fromStudentRow(
      data as unknown as Record<string, unknown>,
    );

    // Persist preferred stops
    if (student.preferredStops) {
      await this.persistPreferredStops(
        createdStudent.id,
        student.preferredStops,
      );
    }

    return createdStudent;
  }
  async deleteStudent(id: number): Promise<void> {
    const { error } = await this.supabase
      .from('students')
      .delete()
      .eq('id', id);

    if (error) {
      throw error;
    }
  }
  async updateStudent(
    id: number,
    student: Omit<StudentDto, 'id' | 'registrationFormId'>,
  ): Promise<StudentDto> {
    const { data, error } = await this.supabase
      .from('students')
      .update({
        name: student.name,
        age: student.age,
        grade: student.grade,
        school_id: student.schoolId,
        route_option_id: student.routeOptionId,
        requested_door_to_door: student.requestedDoorToDoor,
      })
      .eq('id', id)
      .select(STUDENT_DB_KEYS.join(', '))
      .single();

    if (error) {
      throw error;
    }

    if (!data) {
      throw new Error(`Student with id ${id} not found`);
    }

    // Persist preferred stops
    await this.persistPreferredStops(id, student.preferredStops);

    return await this.fromStudentRow(
      data as unknown as Record<string, unknown>,
    );
  }

  async getRouteOptionIdsBySchoolId(schoolId: number): Promise<number[]> {
    const { data, error } = await this.supabase
      .from('school_route_options')
      .select('id, school_id, route_option_id')
      .eq('school_id', schoolId);

    if (error) {
      throw error;
    }

    return data?.map((row) => row.route_option_id) ?? [];
  }

  async isSchoolActive(schoolId: number): Promise<boolean> {
    const { data, error } = await this.supabase
      .from('schools')
      .select('is_active')
      .eq('id', schoolId)
      .single();

    if (error) {
      throw error;
    }

    return data?.is_active ?? false;
  }

  async isRouteOptionLinkedToActiveRoute(
    routeOptionId: number,
  ): Promise<boolean> {
    const { data: entitlements } = await this.supabase
      .from('route_option_entitlements')
      .select('route_run_id')
      .eq('route_option_id', routeOptionId);

    if (!entitlements || entitlements.length === 0) {
      return false;
    }

    const { data: runs } = await this.supabase
      .from('route_runs')
      .select('route_id')
      .in(
        'id',
        entitlements.map((e) => e.route_run_id),
      );

    if (!runs || runs.length === 0) {
      return false;
    }

    const routeIds = [...new Set(runs.map((r) => r.route_id))];

    const { data: inactiveRoutes } = await this.supabase
      .from('routes')
      .select('id')
      .in('id', routeIds)
      .eq('is_active', false)
      .limit(1);

    return (inactiveRoutes?.length ?? 0) === 0;
  }

  // Student Route Option materialization methods

  private fromStudentRouteOptionRow(
    row: Record<string, unknown>,
  ): StudentRouteOptionDto {
    const result: Record<string, unknown> = {};
    for (const [key, dbKey] of Object.entries(
      STUDENT_ROUTE_OPTION_KEY_TO_DB_COLUMN,
    )) {
      result[key] = row[dbKey];
    }
    return result as unknown as StudentRouteOptionDto;
  }

  async materializeStudentRouteOption(
    studentId: number,
  ): Promise<StudentRouteOptionDto> {
    // Get the student to find their route_option_id
    const student = await this.getStudentById(studentId);

    // Fetch the current route option data
    const { data: routeOption, error: roError } = await this.supabase
      .from('route_options')
      .select('*')
      .eq('id', student.routeOptionId)
      .single();

    if (roError) {
      throw roError;
    }

    // Delete existing materialization if present (for idempotency on re-submission)
    await this.deleteStudentRouteOptionByStudentId(studentId);

    // Insert the snapshot
    const { data: sro, error: sroError } = await this.supabase
      .from('student_route_options')
      .insert({
        student_id: studentId,
        route_option_id: routeOption.id,
        name: routeOption.name,
        price_units: routeOption.price_units,
        price_currency: routeOption.price_currency,
        is_door_to_door_offered: routeOption.is_door_to_door_offered,
        door_to_door_price_per_family_units:
          routeOption.door_to_door_price_per_family_units,
        door_to_door_price_per_student_units:
          routeOption.door_to_door_price_per_student_units,
      })
      .select('*')
      .single();

    if (sroError) {
      throw sroError;
    }

    // Fetch and copy entitlements
    const { data: entitlements, error: entError } = await this.supabase
      .from('route_option_entitlements')
      .select('route_run_id')
      .eq('route_option_id', routeOption.id);

    if (entError) {
      throw entError;
    }

    if (entitlements && entitlements.length > 0) {
      const { error: insertEntError } = await this.supabase
        .from('student_route_option_entitlements')
        .insert(
          entitlements.map((e) => ({
            student_route_option_id: sro.id,
            route_run_id: e.route_run_id,
          })),
        );

      if (insertEntError) {
        throw insertEntError;
      }
    }

    return this.fromStudentRouteOptionRow(
      sro as unknown as Record<string, unknown>,
    );
  }

  async getStudentRouteOptionByStudentId(
    studentId: number,
  ): Promise<StudentRouteOptionDto | null> {
    const { data, error } = await this.supabase
      .from('student_route_options')
      .select('*')
      .eq('student_id', studentId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data
      ? this.fromStudentRouteOptionRow(
          data as unknown as Record<string, unknown>,
        )
      : null;
  }

  async deleteStudentRouteOptionByStudentId(studentId: number): Promise<void> {
    // Cascade will handle entitlements
    const { error } = await this.supabase
      .from('student_route_options')
      .delete()
      .eq('student_id', studentId);

    // Ignore "no rows" error
    if (error && error.code !== 'PGRST116') {
      throw error;
    }
  }

  async updateStudentRouteOption(
    studentId: number,
    data: Partial<
      Omit<StudentRouteOptionDto, 'id' | 'studentId' | 'createdAt'>
    >,
  ): Promise<StudentRouteOptionDto> {
    const updateData: Record<string, unknown> = {};

    if (data.routeOptionId !== undefined) {
      updateData.route_option_id = data.routeOptionId;
    }
    if (data.name !== undefined) {
      updateData.name = data.name;
    }
    if (data.priceUnits !== undefined) {
      updateData.price_units = data.priceUnits;
    }
    if (data.priceCurrency !== undefined) {
      updateData.price_currency = data.priceCurrency;
    }
    if (data.isDoorToDoorOffered !== undefined) {
      updateData.is_door_to_door_offered = data.isDoorToDoorOffered;
    }
    if (data.doorToDoorPricePerFamilyUnits !== undefined) {
      updateData.door_to_door_price_per_family_units =
        data.doorToDoorPricePerFamilyUnits;
    }
    if (data.doorToDoorPricePerStudentUnits !== undefined) {
      updateData.door_to_door_price_per_student_units =
        data.doorToDoorPricePerStudentUnits;
    }

    const { data: result, error } = await this.supabase
      .from('student_route_options')
      .update(updateData)
      .eq('student_id', studentId)
      .select('*')
      .single();

    if (error) {
      throw error;
    }

    if (!result) {
      throw new Error(
        `Student route option for student ${studentId} not found`,
      );
    }

    return this.fromStudentRouteOptionRow(
      result as unknown as Record<string, unknown>,
    );
  }
}
