-- Drop the existing policies
DROP POLICY IF EXISTS "Admins can read all user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can insert user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can update user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can delete user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;

-- Create simpler policies that check the JWT claim directly
-- This avoids the circular dependency issue

-- Allow admins to read all user roles
CREATE POLICY "Admins can read all user roles" ON public.user_roles
AS PERMISSIVE FOR SELECT
TO authenticated
USING (
  -- Check if the current user has admin role in their JWT
  (auth.jwt() ->> 'user_role')::text = 'admin'
);

-- Allow admins to insert user roles
CREATE POLICY "Admins can insert user roles" ON public.user_roles
AS PERMISSIVE FOR INSERT
TO authenticated
WITH CHECK (
  (auth.jwt() ->> 'user_role')::text = 'admin'
);

-- Allow admins to update user roles
CREATE POLICY "Admins can update user roles" ON public.user_roles
AS PERMISSIVE FOR UPDATE
TO authenticated
USING (
  (auth.jwt() ->> 'user_role')::text = 'admin'
)
WITH CHECK (
  (auth.jwt() ->> 'user_role')::text = 'admin'
);

-- Allow admins to delete user roles
CREATE POLICY "Admins can delete user roles" ON public.user_roles
AS PERMISSIVE FOR DELETE
TO authenticated
USING (
  (auth.jwt() ->> 'user_role')::text = 'admin'
);

-- Also allow users to see their own roles
CREATE POLICY "Users can view their own roles" ON public.user_roles
AS PERMISSIVE FOR SELECT
TO authenticated
USING (user_id = auth.uid());