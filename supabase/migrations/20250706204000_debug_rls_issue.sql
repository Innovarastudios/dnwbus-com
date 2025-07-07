-- Let's check and ensure RLS is enabled
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Let's also check the profiles table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create a simpler test: allow the specific admin user to do everything
-- This is temporary for debugging
CREATE POLICY "Debug - specific admin can do everything" ON public.user_roles
AS PERMISSIVE FOR ALL
TO authenticated
USING (auth.uid() = 'bf1d3331-685a-4205-b328-c7245e33e4a3'::uuid)
WITH CHECK (auth.uid() = 'bf1d3331-685a-4205-b328-c7245e33e4a3'::uuid);

-- Also ensure the admin can read/write profiles
CREATE POLICY "Debug - specific admin can read profiles" ON public.profiles
AS PERMISSIVE FOR SELECT
TO authenticated
USING (auth.uid() = 'bf1d3331-685a-4205-b328-c7245e33e4a3'::uuid);

CREATE POLICY "Debug - specific admin can update profiles" ON public.profiles
AS PERMISSIVE FOR UPDATE
TO authenticated
USING (auth.uid() = 'bf1d3331-685a-4205-b328-c7245e33e4a3'::uuid)
WITH CHECK (auth.uid() = 'bf1d3331-685a-4205-b328-c7245e33e4a3'::uuid);