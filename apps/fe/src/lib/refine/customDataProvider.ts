import { DataProvider } from '@refinedev/core';
import { dataProvider as supabaseDataProvider } from '@refinedev/supabase';
import { SupabaseClient } from '@supabase/supabase-js';
import { generateInvoicesForRegistration } from '@/lib/invoices/service';
import { SupabaseRegistrationFormPersistenceService } from '@/lib/registration/infra/supabase';

export const customDataProvider = (
  supabaseClient: SupabaseClient,
): DataProvider => {
  const baseDataProvider = supabaseDataProvider(supabaseClient);

  return {
    ...baseDataProvider,
    update: async ({ resource, id, variables, meta }) => {
      // Handle user_admin_view updates specially
      if (resource === 'user_admin_view') {
        const { roles, first_name, last_name, prefix, phone_number } =
          variables as {
            roles?: string[];
            first_name?: string;
            last_name?: string;
            prefix?: string;
            phone_number?: string;
          };

        try {
          // Update profile information
          const { error: profileError } = await supabaseClient
            .from('profiles')
            .update({
              first_name,
              last_name,
              prefix,
              phone_number,
            })
            .eq('id', id);

          if (profileError) {
            throw profileError;
          }

          // First, get existing roles
          const { data: existingRoles, error: fetchRolesError } =
            await supabaseClient
              .from('user_roles')
              .select('role')
              .eq('user_id', id);

          if (fetchRolesError && fetchRolesError.code !== 'PGRST116') {
            throw fetchRolesError;
          }

          const existingRoleValues = (existingRoles || []).map((r) => r.role);
          const newRoleValues = roles || [];

          // Determine which roles to add and remove
          const rolesToAdd = newRoleValues.filter(
            (role) => !existingRoleValues.includes(role),
          );
          const rolesToRemove = existingRoleValues.filter(
            (role) => !newRoleValues.includes(role),
          );

          // Remove roles that are no longer needed
          if (rolesToRemove.length > 0) {
            const { error: deleteError } = await supabaseClient
              .from('user_roles')
              .delete()
              .eq('user_id', id)
              .in('role', rolesToRemove);

            if (deleteError) {
              throw deleteError;
            }
          }

          // Add new roles
          if (rolesToAdd.length > 0) {
            const rolesToInsert = rolesToAdd.map((role: string) => ({
              user_id: id,
              role: role,
            }));

            const { error: insertError } = await supabaseClient
              .from('user_roles')
              .insert(rolesToInsert);

            if (insertError) {
              throw insertError;
            }
          }

          // Fetch the updated record from the view
          const { data, error: fetchError } = await supabaseClient
            .from('user_admin_view')
            .select('*')
            .eq('id', id)
            .single();

          if (fetchError) {
            throw fetchError;
          }

          return { data };
        } catch (error) {
          throw error;
        }
      }

      // Handle registrations_admin_view updates specially
      if (
        resource === 'registrations_admin_view' ||
        resource === 'registrations'
      ) {
        const {
          parent_first_name,
          parent_last_name,
          parent_phone,
          school_year,
          submitted_at,
          terms_accepted_at,
          payment_policy_accepted_at,
          students,
          user_id,
        } = variables as {
          parent_first_name?: string;
          parent_last_name?: string;
          parent_phone?: string;
          school_year?: number;
          submitted_at?: string | null;
          terms_accepted_at?: string | null;
          payment_policy_accepted_at?: string | null;
          students?: Array<{
            id: number;
            name: string;
            age: number;
            grade: string;
            school_name: string;
            route_option_name: string;
            door_to_door_requested: boolean;
            door_to_door_pickup_address?: string;
            school_id?: string;
            route_option_id?: string;
            preferred_stops_edit_state?: Record<number, number>;
          }>;
          user_id?: string;
        };

        try {
          // Get the user_id from the registration if not provided
          let registrationUserId = user_id;
          if (!registrationUserId) {
            const { data: regData, error: regError } = await supabaseClient
              .from('registration_forms')
              .select('user_id')
              .eq('id', id)
              .single();

            if (regError) throw regError;
            registrationUserId = regData.user_id;
          }

          // Update profile information
          if (parent_first_name || parent_last_name || parent_phone) {
            const profileUpdate: {
              first_name?: string;
              last_name?: string;
              phone_number?: string;
            } = {};
            if (parent_first_name) profileUpdate.first_name = parent_first_name;
            if (parent_last_name) profileUpdate.last_name = parent_last_name;
            if (parent_phone) profileUpdate.phone_number = parent_phone;

            const { error: profileError } = await supabaseClient
              .from('profiles')
              .update(profileUpdate)
              .eq('id', registrationUserId);

            if (profileError) throw profileError;
          }

          // Update registration form
          const registrationUpdate: {
            school_year?: number;
            submitted_at?: string | null;
            terms_accepted_at?: string | null;
            payment_policy_accepted_at?: string | null;
          } = {};
          if (school_year !== undefined)
            registrationUpdate.school_year = school_year;
          if (submitted_at !== undefined)
            registrationUpdate.submitted_at = submitted_at;
          if (terms_accepted_at !== undefined)
            registrationUpdate.terms_accepted_at = terms_accepted_at;
          if (payment_policy_accepted_at !== undefined)
            registrationUpdate.payment_policy_accepted_at =
              payment_policy_accepted_at;

          if (Object.keys(registrationUpdate).length > 0) {
            const { error: regFormError } = await supabaseClient
              .from('registration_forms')
              .update(registrationUpdate)
              .eq('id', id);

            if (regFormError) throw regFormError;
          }

          // Handle students: create, update, and delete
          if (students && Array.isArray(students)) {
            // Get existing student IDs for this registration
            const { data: existingStudents, error: existingStudentsError } =
              await supabaseClient
                .from('students')
                .select('id')
                .eq('registration_form_id', id);

            if (existingStudentsError) throw existingStudentsError;

            const existingStudentIds = new Set(
              (existingStudents || []).map((s) => s.id),
            );
            const newStudentIds = new Set(
              students.filter((s) => s.id > 0).map((s) => s.id),
            );

            // Delete students that are no longer in the list
            const studentsToDelete = [...existingStudentIds].filter(
              (id) => !newStudentIds.has(id),
            );
            if (studentsToDelete.length > 0) {
              const { error: deleteError } = await supabaseClient
                .from('students')
                .delete()
                .in('id', studentsToDelete);

              if (deleteError) throw deleteError;
            }

            // Process each student
            for (const student of students) {
              // Get school and route option IDs from names
              let schoolId = student.school_id;
              let routeOptionId = student.route_option_id;

              if (student.school_name && !schoolId) {
                const { data: schoolData } = await supabaseClient
                  .from('schools')
                  .select('id')
                  .eq('name', student.school_name)
                  .single();
                schoolId = schoolData?.id;
              }

              if (student.route_option_name && !routeOptionId) {
                const { data: routeData } = await supabaseClient
                  .from('route_options')
                  .select('id')
                  .eq('name', student.route_option_name)
                  .single();
                routeOptionId = routeData?.id;
              }

              if (student.id < 0) {
                // New student - insert
                const { data: insertedStudent, error: insertError } =
                  await supabaseClient
                    .from('students')
                    .insert({
                      registration_form_id: id,
                      name: student.name,
                      age: student.age,
                      grade: student.grade,
                      school_id: schoolId,
                      route_option_id: routeOptionId,
                      requested_door_to_door: student.door_to_door_requested,
                      door_to_door_pickup_address:
                        student.door_to_door_pickup_address,
                    })
                    .select('id')
                    .single();

                if (insertError) throw insertError;

                // Persist preferred stops for new student
                if (student.preferred_stops_edit_state && insertedStudent) {
                  const persistenceService =
                    new SupabaseRegistrationFormPersistenceService(
                      supabaseClient,
                    );
                  await persistenceService.persistPreferredStops(
                    insertedStudent.id,
                    student.preferred_stops_edit_state,
                  );
                }
              } else {
                // Existing student - update
                const studentUpdate: {
                  name: string;
                  age: number;
                  grade: string;
                  requested_door_to_door: boolean;
                  door_to_door_pickup_address?: string;
                  school_id?: string;
                  route_option_id?: string;
                } = {
                  name: student.name,
                  age: student.age,
                  grade: student.grade,
                  requested_door_to_door: student.door_to_door_requested,
                  door_to_door_pickup_address:
                    student.door_to_door_pickup_address,
                };

                if (schoolId) studentUpdate.school_id = schoolId;
                if (routeOptionId)
                  studentUpdate.route_option_id = routeOptionId;

                const { error: studentError } = await supabaseClient
                  .from('students')
                  .update(studentUpdate)
                  .eq('id', student.id);

                if (studentError) throw studentError;

                // Persist preferred stops for existing student
                if (student.preferred_stops_edit_state !== undefined) {
                  const persistenceService =
                    new SupabaseRegistrationFormPersistenceService(
                      supabaseClient,
                    );
                  await persistenceService.persistPreferredStops(
                    student.id,
                    student.preferred_stops_edit_state,
                  );
                }
              }
            }
          }

          // Materialize route options and generate invoices if being submitted
          if (submitted_at !== undefined && submitted_at !== null) {
            const persistenceService =
              new SupabaseRegistrationFormPersistenceService(supabaseClient);

            // Get all students for this registration
            const allStudents =
              await persistenceService.getStudentsByRegistrationFormId(
                id as number,
              );

            // Materialize route options for each student
            for (const student of allStudents) {
              await persistenceService.materializeStudentRouteOption(
                student.id,
              );
            }

            // Generate invoices for the registration
            await generateInvoicesForRegistration(supabaseClient, id as number);
          }

          // Fetch the updated record from the view
          const { data, error: fetchError } = await supabaseClient
            .from('registrations_admin_view')
            .select('*')
            .eq('id', id)
            .single();

          if (fetchError) throw fetchError;

          return { data };
        } catch (error) {
          throw error;
        }
      }

      // For all other resources, use the base data provider
      return baseDataProvider.update({ resource, id, variables, meta });
    },
  };
};
