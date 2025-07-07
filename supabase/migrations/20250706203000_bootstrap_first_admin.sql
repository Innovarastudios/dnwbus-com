-- This migration creates a temporary policy to allow creating the first admin
-- and then provides instructions for cleanup

-- Create a temporary policy that allows ANY authenticated user to make themselves admin
-- if NO admins exist in the system
CREATE POLICY "Bootstrap first admin - TEMPORARY" ON public.user_roles
AS PERMISSIVE FOR INSERT
TO authenticated
WITH CHECK (
  -- Only allow if:
  -- 1. No admins exist in the system
  -- 2. The user is adding the admin role to themselves
  -- 3. They are adding the 'admin' role specifically
  NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin')
  AND user_id = auth.uid()
  AND role = 'admin'
);

-- IMPORTANT: After running this migration and creating your first admin:
-- 1. Go to the Supabase dashboard
-- 2. Navigate to Database > Tables > user_roles
-- 3. Insert a new row with:
--    - user_id: your user ID (bf1d3331-685a-4205-b328-c7245e33e4a3)
--    - role: admin
-- 4. Then drop this temporary policy by running:
--    DROP POLICY "Bootstrap first admin - TEMPORARY" ON public.user_roles;