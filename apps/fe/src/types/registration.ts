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

// School year interface
export interface ISchoolYear {
  id: number;
  name: string;
  is_active: boolean;
  deposit_per_child_units: number;
}

// Admin view types
export interface IPreferredStop {
  route_run_id: number;
  stop_id: number;
  stop_address: string;
  route_time: 'am' | 'pm' | 'both';
}

export interface IStudentAdminView {
  id: number;
  name: string;
  age: number;
  grade: string;
  school_name: string;
  school_id: number;
  route_option_id: number;
  route_option_name: string;
  door_to_door_requested: boolean;
  door_to_door_pickup_address?: string;
  // Materialized pricing fields
  is_pricing_materialized: boolean;
  price_units: number;
  price_currency: string;
  is_door_to_door_offered: boolean;
  door_to_door_price_per_family_units: number | null;
  door_to_door_price_per_student_units: number | null;
  // Preferred stops
  preferred_stops?: IPreferredStop[]; // Display format (from view)
  preferred_stops_edit_state?: Record<number, number>; // Edit format (route_run_id → stop_id)
}

export interface IRegistrationAdminView {
  id: number;
  user_id: string;
  school_year: number;
  school_year_name: string;
  created_at: string;
  updated_at: string;
  submitted_at: string | null;
  terms_accepted_at: string | null;
  payment_policy_accepted_at: string | null;
  parent_first_name: string;
  parent_last_name: string;
  parent_email: string;
  parent_phone: string;
  parent_full_name: string;
  student_count: number;
  total_cost_units: number;
  status:
    | 'Submitted'
    | 'Payment Policy Accepted'
    | 'Terms Accepted'
    | 'In Progress';
  students?: IStudentAdminView[];
  [key: string]: unknown; // Add index signature for Refine compatibility
}
