-- Drop the recursive policies
DROP POLICY IF EXISTS "admin_full_access_roles" ON public.user_roles;
DROP POLICY IF EXISTS "admin_can_see_all_profiles" ON public.profiles;
DROP POLICY IF EXISTS "admin_can_update_all_profiles" ON public.profiles;

-- Create a security definer function that checks admin status
-- This breaks the recursion by running with elevated privileges
CREATE OR REPLACE FUNCTION public.auth_is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = auth.uid()
    AND role = 'admin'
  );
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.auth_is_admin() TO authenticated;

-- Now create policies using this function
CREATE POLICY "admin_full_access_roles" ON public.user_roles
AS PERMISSIVE FOR ALL
TO authenticated
USING (public.auth_is_admin())
WITH CHECK (public.auth_is_admin());

CREATE POLICY "admin_can_see_all_profiles" ON public.profiles
AS PERMISSIVE FOR SELECT
TO authenticated
USING (public.auth_is_admin());

CREATE POLICY "admin_can_update_all_profiles" ON public.profiles
AS PERMISSIVE FOR UPDATE
TO authenticated
USING (public.auth_is_admin())
WITH CHECK (public.auth_is_admin());