import { DataProvider } from '@refinedev/core';
import { dataProvider as supabaseDataProvider } from '@refinedev/supabase';
import { SupabaseClient } from '@supabase/supabase-js';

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

      // For all other resources, use the base data provider
      return baseDataProvider.update({ resource, id, variables, meta });
    },
  };
};
