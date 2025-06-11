import { SupabaseClient } from '@supabase/supabase-js';
import {
  RegistrationFormDto,
  RegistrationFormPersistenceService,
  StudentDto,
} from '../interfaces';

const KEY_TO_DB_COLUMN = {
  id: 'id',
  userId: 'user_id',
  schoolYear: 'school_year',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  submittedAt: 'submitted_at',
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
};

const STUDENT_DB_KEYS = Object.values(STUDENT_KEY_TO_DB_COLUMN);

export class SupabaseRegistrationFormPersistenceService
  implements RegistrationFormPersistenceService
{
  constructor(private readonly supabase: SupabaseClient) {}

  private fromRow(row: Record<string, unknown>): RegistrationFormDto {
    const result: Record<string, unknown> = {};
    for (const [key, dbKey] of Object.entries(KEY_TO_DB_COLUMN)) {
      result[key] = row[dbKey];
    }
    return result as RegistrationFormDto;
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

  private fromStudentRow(row: Record<string, unknown>): StudentDto {
    const result: Record<string, unknown> = {};
    for (const [key, dbKey] of Object.entries(STUDENT_KEY_TO_DB_COLUMN)) {
      result[key] = row[dbKey];
    }
    return result as StudentDto;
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

    return this.fromRow(data);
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

    return data?.map(this.fromRow) ?? [];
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

    return this.fromRow(data);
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

    return this.fromRow(data);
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

    return data?.map(this.fromStudentRow) ?? [];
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

    return this.fromStudentRow(data);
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
      })
      .select(STUDENT_DB_KEYS.join(', '))
      .single();

    if (error) {
      throw error;
    }

    return this.fromStudentRow(data);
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
      .update(student)
      .eq('id', id)
      .select(STUDENT_DB_KEYS.join(', '))
      .single();

    if (error) {
      throw error;
    }

    return this.fromStudentRow(data);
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
}
