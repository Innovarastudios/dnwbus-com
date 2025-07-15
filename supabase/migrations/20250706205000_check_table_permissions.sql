-- Check and grant permissions on user_roles table to authenticated users
GRANT ALL ON public.user_roles TO authenticated;
GRANT USAGE ON SEQUENCE public.user_roles_id_seq TO authenticated;

-- Also grant permissions on profiles table
GRANT ALL ON public.profiles TO authenticated;

-- Grant usage on the app_role type
GRANT USAGE ON TYPE public.app_role TO authenticated;