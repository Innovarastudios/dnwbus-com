import { StudentGrade } from '@/lib/registration/interfaces';

export interface Student {
  id?: number;
  registration_form_id: number;
  name?: string;
  age?: number;
  grade?: StudentGrade;
  school_id?: string;
  route_option_id?: string;
  requested_door_to_door?: boolean;
}

export interface RegistrationForm {
  id: number;
  user_id?: string;
  school_year?: number;
  created_at?: string;
  updated_at?: string;
  submitted_at?: string | null;
  students?: Student[];
}

export class RegistrationFormEntity implements RegistrationForm {
  id: number;
  user_id?: string;
  school_year?: number;
  created_at?: string;
  updated_at?: string;
  submitted_at?: string | null;
  students: Student[];

  constructor(data: RegistrationForm) {
    this.id = data.id;
    this.user_id = data.user_id;
    this.school_year = data.school_year;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
    this.submitted_at = data.submitted_at;
    this.students = data.students || [];
  }
}
