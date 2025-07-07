-- First, let's check and potentially fix the profiles table policies
-- Drop existing admin policies on profiles if they exist
DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can read all profiles" ON public.profiles;

-- Create new policies for profiles using the is_admin function
CREATE POLICY "Admins can read all profiles" ON public.profiles
AS PERMISSIVE FOR SELECT
TO authenticated
USING (
  -- Allow users to read their own profile OR admins to read any profile
  id = auth.uid() OR public.is_admin(auth.uid())
);

CREATE POLICY "Admins can update any profile" ON public.profiles
AS PERMISSIVE FOR UPDATE
TO authenticated
USING (
  -- Allow users to update their own profile OR admins to update any profile
  id = auth.uid() OR public.is_admin(auth.uid())
)
WITH CHECK (
  -- Same check for the updated data
  id = auth.uid() OR public.is_admin(auth.uid())
);

-- Now let's add a special policy to allow the creation of the first admin
-- This policy allows any authenticated user to make themselves an admin if no admins exist
CREATE POLICY "Allow first admin creation" ON public.user_roles
AS PERMISSIVE FOR INSERT
TO authenticated
WITH CHECK (
  -- Only allow if no admins exist AND the user is adding the admin role to themselves
  NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin')
  AND user_id = auth.uid()
  AND role = 'admin'
);

-- Also create a policy that allows users to see their own roles
CREATE POLICY "Users can view their own roles" ON public.user_roles
AS PERMISSIVE FOR SELECT
TO authenticated
USING (user_id = auth.uid());