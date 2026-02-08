export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      addresses: {
        Row: {
          address_line1: string | null;
          address_line2: string | null;
          address_text: string | null;
          address_type: Database['public']['Enums']['address_type'] | null;
          city: string | null;
          country: string | null;
          id: number;
          latitude: number | null;
          longitude: number | null;
          state: string | null;
          user_id: string;
          zip: string | null;
        };
        Insert: {
          address_line1?: string | null;
          address_line2?: string | null;
          address_text?: string | null;
          address_type?: Database['public']['Enums']['address_type'] | null;
          city?: string | null;
          country?: string | null;
          id?: number;
          latitude?: number | null;
          longitude?: number | null;
          state?: string | null;
          user_id: string;
          zip?: string | null;
        };
        Update: {
          address_line1?: string | null;
          address_line2?: string | null;
          address_text?: string | null;
          address_type?: Database['public']['Enums']['address_type'] | null;
          city?: string | null;
          country?: string | null;
          id?: number;
          latitude?: number | null;
          longitude?: number | null;
          state?: string | null;
          user_id?: string;
          zip?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'addresses_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'user_admin_view';
            referencedColumns: ['id'];
          },
        ];
      };
      banners: {
        Row: {
          created_at: string;
          cta_text: string | null;
          cta_url: string | null;
          description: string | null;
          id: number;
          is_active: boolean;
          title: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          cta_text?: string | null;
          cta_url?: string | null;
          description?: string | null;
          id?: number;
          is_active?: boolean;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          cta_text?: string | null;
          cta_url?: string | null;
          description?: string | null;
          id?: number;
          is_active?: boolean;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      invoices: {
        Row: {
          amount_currency: string;
          amount_units: number;
          created_at: string;
          due_date: string;
          id: number;
          invoice_date: string;
          invoice_type: string;
          quickbooks_invoice_id: string | null;
          quickbooks_sync_token: string | null;
          registration_form_id: number;
          updated_at: string;
        };
        Insert: {
          amount_currency?: string;
          amount_units: number;
          created_at?: string;
          due_date: string;
          id?: number;
          invoice_date: string;
          invoice_type?: string;
          quickbooks_invoice_id?: string | null;
          quickbooks_sync_token?: string | null;
          registration_form_id: number;
          updated_at?: string;
        };
        Update: {
          amount_currency?: string;
          amount_units?: number;
          created_at?: string;
          due_date?: string;
          id?: number;
          invoice_date?: string;
          invoice_type?: string;
          quickbooks_invoice_id?: string | null;
          quickbooks_sync_token?: string | null;
          registration_form_id?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'invoices_registration_form_id_fkey';
            columns: ['registration_form_id'];
            isOneToOne: false;
            referencedRelation: 'registration_forms';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'invoices_registration_form_id_fkey';
            columns: ['registration_form_id'];
            isOneToOne: false;
            referencedRelation: 'registrations_admin_view';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          first_name: string;
          id: string;
          last_name: string;
          phone_number: string;
          prefix: Database['public']['Enums']['prefix'] | null;
          quickbooks_customer_id: string | null;
        };
        Insert: {
          first_name: string;
          id: string;
          last_name: string;
          phone_number: string;
          prefix?: Database['public']['Enums']['prefix'] | null;
          quickbooks_customer_id?: string | null;
        };
        Update: {
          first_name?: string;
          id?: string;
          last_name?: string;
          phone_number?: string;
          prefix?: Database['public']['Enums']['prefix'] | null;
          quickbooks_customer_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'profiles_id_fkey';
            columns: ['id'];
            isOneToOne: true;
            referencedRelation: 'user_admin_view';
            referencedColumns: ['id'];
          },
        ];
      };
      quickbooks_settings: {
        Row: {
          access_token: string | null;
          company_id: string | null;
          connected_at: string | null;
          created_at: string | null;
          environment: string;
          id: string;
          oauth_state: string | null;
          organization_id: string;
          refresh_token: string | null;
          updated_at: string | null;
        };
        Insert: {
          access_token?: string | null;
          company_id?: string | null;
          connected_at?: string | null;
          created_at?: string | null;
          environment?: string;
          id?: string;
          oauth_state?: string | null;
          organization_id: string;
          refresh_token?: string | null;
          updated_at?: string | null;
        };
        Update: {
          access_token?: string | null;
          company_id?: string | null;
          connected_at?: string | null;
          created_at?: string | null;
          environment?: string;
          id?: string;
          oauth_state?: string | null;
          organization_id?: string;
          refresh_token?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      registration_forms: {
        Row: {
          created_at: string;
          id: number;
          payment_policy_accepted_at: string | null;
          school_year: number;
          submitted_at: string | null;
          terms_accepted_at: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: never;
          payment_policy_accepted_at?: string | null;
          school_year: number;
          submitted_at?: string | null;
          terms_accepted_at?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: never;
          payment_policy_accepted_at?: string | null;
          school_year?: number;
          submitted_at?: string | null;
          terms_accepted_at?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'registration_forms_school_year_fkey';
            columns: ['school_year'];
            isOneToOne: false;
            referencedRelation: 'school_years';
            referencedColumns: ['id'];
          },
        ];
      };
      route_option_entitlements: {
        Row: {
          id: number;
          route_option_id: number;
          route_run_id: number;
        };
        Insert: {
          id?: number;
          route_option_id: number;
          route_run_id: number;
        };
        Update: {
          id?: number;
          route_option_id?: number;
          route_run_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'route_option_entitlements_route_option_id_fkey';
            columns: ['route_option_id'];
            isOneToOne: false;
            referencedRelation: 'route_options';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'route_option_entitlements_route_run_id_fkey';
            columns: ['route_run_id'];
            isOneToOne: false;
            referencedRelation: 'route_runs';
            referencedColumns: ['id'];
          },
        ];
      };
      route_options: {
        Row: {
          door_to_door_price_per_family_units: number | null;
          door_to_door_price_per_student_units: number | null;
          id: number;
          is_door_to_door_offered: boolean;
          name: string;
          price_currency: string;
          price_units: number;
        };
        Insert: {
          door_to_door_price_per_family_units?: number | null;
          door_to_door_price_per_student_units?: number | null;
          id?: number;
          is_door_to_door_offered?: boolean;
          name: string;
          price_currency?: string;
          price_units: number;
        };
        Update: {
          door_to_door_price_per_family_units?: number | null;
          door_to_door_price_per_student_units?: number | null;
          id?: number;
          is_door_to_door_offered?: boolean;
          name?: string;
          price_currency?: string;
          price_units?: number;
        };
        Relationships: [];
      };
      route_run_stops: {
        Row: {
          id: number;
          position: number;
          route_run_id: number;
          stop_id: number;
        };
        Insert: {
          id?: number;
          position: number;
          route_run_id: number;
          stop_id: number;
        };
        Update: {
          id?: number;
          position?: number;
          route_run_id?: number;
          stop_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'route_run_stops_route_run_id_fkey';
            columns: ['route_run_id'];
            isOneToOne: false;
            referencedRelation: 'route_runs';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'route_run_stops_stop_id_fkey';
            columns: ['stop_id'];
            isOneToOne: false;
            referencedRelation: 'stops';
            referencedColumns: ['id'];
          },
        ];
      };
      route_runs: {
        Row: {
          id: number;
          route_id: number;
          route_time: Database['public']['Enums']['route_time'];
        };
        Insert: {
          id?: number;
          route_id: number;
          route_time: Database['public']['Enums']['route_time'];
        };
        Update: {
          id?: number;
          route_id?: number;
          route_time?: Database['public']['Enums']['route_time'];
        };
        Relationships: [
          {
            foreignKeyName: 'route_runs_route_id_fkey';
            columns: ['route_id'];
            isOneToOne: false;
            referencedRelation: 'routes';
            referencedColumns: ['id'];
          },
        ];
      };
      routes: {
        Row: {
          code: string;
          id: number;
          is_active: boolean;
          name: string;
        };
        Insert: {
          code: string;
          id?: number;
          is_active?: boolean;
          name: string;
        };
        Update: {
          code?: string;
          id?: number;
          is_active?: boolean;
          name?: string;
        };
        Relationships: [];
      };
      school_route_options: {
        Row: {
          id: number;
          route_option_id: number;
          school_id: number;
        };
        Insert: {
          id?: number;
          route_option_id: number;
          school_id: number;
        };
        Update: {
          id?: number;
          route_option_id?: number;
          school_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'school_route_options_route_option_id_fkey';
            columns: ['route_option_id'];
            isOneToOne: false;
            referencedRelation: 'route_options';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'school_route_options_school_id_fkey';
            columns: ['school_id'];
            isOneToOne: false;
            referencedRelation: 'schools';
            referencedColumns: ['id'];
          },
        ];
      };
      school_years: {
        Row: {
          created_at: string;
          deposit_per_child_units: number;
          id: number;
          is_active: boolean;
          name: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          deposit_per_child_units?: number;
          id: number;
          is_active?: boolean;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          deposit_per_child_units?: number;
          id?: number;
          is_active?: boolean;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      schools: {
        Row: {
          code: string;
          disclaimer: string | null;
          id: number;
          is_active: boolean;
          name: string;
          type: Database['public']['Enums']['school_type'] | null;
        };
        Insert: {
          code: string;
          disclaimer?: string | null;
          id?: number;
          is_active?: boolean;
          name: string;
          type?: Database['public']['Enums']['school_type'] | null;
        };
        Update: {
          code?: string;
          disclaimer?: string | null;
          id?: number;
          is_active?: boolean;
          name?: string;
          type?: Database['public']['Enums']['school_type'] | null;
        };
        Relationships: [];
      };
      stops: {
        Row: {
          address: string;
          id: number;
          lat: number;
          lon: number;
          name: string | null;
        };
        Insert: {
          address: string;
          id?: number;
          lat: number;
          lon: number;
          name?: string | null;
        };
        Update: {
          address?: string;
          id?: number;
          lat?: number;
          lon?: number;
          name?: string | null;
        };
        Relationships: [];
      };
      student_preferred_stops: {
        Row: {
          created_at: string;
          id: number;
          route_run_id: number;
          stop_id: number;
          student_id: number;
        };
        Insert: {
          created_at?: string;
          id?: number;
          route_run_id: number;
          stop_id: number;
          student_id: number;
        };
        Update: {
          created_at?: string;
          id?: number;
          route_run_id?: number;
          stop_id?: number;
          student_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'student_preferred_stops_route_run_id_fkey';
            columns: ['route_run_id'];
            isOneToOne: false;
            referencedRelation: 'route_runs';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_preferred_stops_stop_id_fkey';
            columns: ['stop_id'];
            isOneToOne: false;
            referencedRelation: 'stops';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_preferred_stops_student_id_fkey';
            columns: ['student_id'];
            isOneToOne: false;
            referencedRelation: 'students';
            referencedColumns: ['id'];
          },
        ];
      };
      student_route_option_entitlements: {
        Row: {
          id: number;
          route_run_id: number;
          student_route_option_id: number;
        };
        Insert: {
          id?: number;
          route_run_id: number;
          student_route_option_id: number;
        };
        Update: {
          id?: number;
          route_run_id?: number;
          student_route_option_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'student_route_option_entitlements_route_run_id_fkey';
            columns: ['route_run_id'];
            isOneToOne: false;
            referencedRelation: 'route_runs';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_route_option_entitlements_sro_id_fkey';
            columns: ['student_route_option_id'];
            isOneToOne: false;
            referencedRelation: 'student_route_options';
            referencedColumns: ['id'];
          },
        ];
      };
      student_route_options: {
        Row: {
          created_at: string;
          door_to_door_price_per_family_units: number | null;
          door_to_door_price_per_student_units: number | null;
          id: number;
          is_door_to_door_offered: boolean;
          name: string;
          price_currency: string;
          price_units: number;
          route_option_id: number;
          student_id: number;
        };
        Insert: {
          created_at?: string;
          door_to_door_price_per_family_units?: number | null;
          door_to_door_price_per_student_units?: number | null;
          id?: number;
          is_door_to_door_offered?: boolean;
          name: string;
          price_currency?: string;
          price_units: number;
          route_option_id: number;
          student_id: number;
        };
        Update: {
          created_at?: string;
          door_to_door_price_per_family_units?: number | null;
          door_to_door_price_per_student_units?: number | null;
          id?: number;
          is_door_to_door_offered?: boolean;
          name?: string;
          price_currency?: string;
          price_units?: number;
          route_option_id?: number;
          student_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'student_route_options_route_option_id_fkey';
            columns: ['route_option_id'];
            isOneToOne: false;
            referencedRelation: 'route_options';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'student_route_options_student_id_fkey';
            columns: ['student_id'];
            isOneToOne: true;
            referencedRelation: 'students';
            referencedColumns: ['id'];
          },
        ];
      };
      students: {
        Row: {
          age: number | null;
          door_to_door_pickup_address: string | null;
          grade: Database['public']['Enums']['student_grade'] | null;
          id: number;
          name: string | null;
          registration_form_id: number;
          requested_door_to_door: boolean;
          route_option_id: number;
          school_id: number;
        };
        Insert: {
          age?: number | null;
          door_to_door_pickup_address?: string | null;
          grade?: Database['public']['Enums']['student_grade'] | null;
          id?: never;
          name?: string | null;
          registration_form_id: number;
          requested_door_to_door?: boolean;
          route_option_id: number;
          school_id: number;
        };
        Update: {
          age?: number | null;
          door_to_door_pickup_address?: string | null;
          grade?: Database['public']['Enums']['student_grade'] | null;
          id?: never;
          name?: string | null;
          registration_form_id?: number;
          requested_door_to_door?: boolean;
          route_option_id?: number;
          school_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'students_registration_form_id_fkey';
            columns: ['registration_form_id'];
            isOneToOne: false;
            referencedRelation: 'registration_forms';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'students_registration_form_id_fkey';
            columns: ['registration_form_id'];
            isOneToOne: false;
            referencedRelation: 'registrations_admin_view';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'students_route_option_id_fkey';
            columns: ['route_option_id'];
            isOneToOne: false;
            referencedRelation: 'route_options';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'students_school_id_fkey';
            columns: ['school_id'];
            isOneToOne: false;
            referencedRelation: 'schools';
            referencedColumns: ['id'];
          },
        ];
      };
      user_roles: {
        Row: {
          id: number;
          role: Database['public']['Enums']['app_role'];
          user_id: string;
        };
        Insert: {
          id?: number;
          role: Database['public']['Enums']['app_role'];
          user_id: string;
        };
        Update: {
          id?: number;
          role?: Database['public']['Enums']['app_role'];
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'user_roles_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'user_admin_view';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      registrations_admin_view: {
        Row: {
          created_at: string | null;
          id: number | null;
          parent_email: string | null;
          parent_first_name: string | null;
          parent_full_name: string | null;
          parent_last_name: string | null;
          parent_phone: string | null;
          payment_policy_accepted_at: string | null;
          school_year: number | null;
          school_year_name: string | null;
          status: string | null;
          student_count: number | null;
          students: Json | null;
          submitted_at: string | null;
          terms_accepted_at: string | null;
          total_cost_units: number | null;
          updated_at: string | null;
          user_id: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'registration_forms_school_year_fkey';
            columns: ['school_year'];
            isOneToOne: false;
            referencedRelation: 'school_years';
            referencedColumns: ['id'];
          },
        ];
      };
      user_admin_view: {
        Row: {
          email: string | null;
          first_name: string | null;
          id: string | null;
          last_name: string | null;
          phone_number: string | null;
          prefix: Database['public']['Enums']['prefix'] | null;
          quickbooks_customer_id: string | null;
          roles: Database['public']['Enums']['app_role'][] | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      auth_is_admin: { Args: never; Returns: boolean };
      authorize_admin: { Args: never; Returns: boolean };
      custom_access_token_hook: { Args: { event: Json }; Returns: Json };
      get_user_email: {
        Args: { user_id: string };
        Returns: {
          email: string;
        }[];
      };
      is_admin: { Args: { user_id: string }; Returns: boolean };
      test_admin_view: {
        Args: { test_user_id: string };
        Returns: {
          auth_uid_result: string;
          has_admin_role: boolean;
          id: number;
          parent_email: string;
          user_id: string;
        }[];
      };
    };
    Enums: {
      address_type: 'primary' | 'alternate' | 'billing' | 'pickup' | 'drop-off';
      app_role: 'admin';
      prefix: 'Mr' | 'Mrs' | 'Miss' | 'Dr' | 'Rabbi';
      route_time: 'am' | 'pm' | 'both';
      school_type: 'Elementary' | 'High School' | 'Minyan';
      student_grade:
        | 'Kindergarten'
        | '1'
        | '2'
        | '3'
        | '4'
        | '5'
        | '6'
        | '7'
        | '8'
        | '9'
        | '10'
        | '11'
        | '12'
        | 'Yeshiva';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  'public'
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] &
        DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] &
        DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema['Enums']
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      address_type: ['primary', 'alternate', 'billing', 'pickup', 'drop-off'],
      app_role: ['admin'],
      prefix: ['Mr', 'Mrs', 'Miss', 'Dr', 'Rabbi'],
      route_time: ['am', 'pm', 'both'],
      school_type: ['Elementary', 'High School', 'Minyan'],
      student_grade: [
        'Kindergarten',
        '1',
        '2',
        '3',
        '4',
        '5',
        '6',
        '7',
        '8',
        '9',
        '10',
        '11',
        '12',
        'Yeshiva',
      ],
    },
  },
} as const;
