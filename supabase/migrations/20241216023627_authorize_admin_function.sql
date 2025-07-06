-- Create or replace the authorize_admin function
CREATE OR REPLACE FUNCTION public.authorize_admin()
RETURNS boolean AS $$
DECLARE
  user_role public.app_role;
  admin_role public.app_role;
BEGIN
  -- Fetch user role once and store it to reduce number of calls
  SELECT (auth.jwt() ->> 'user_role')::public.app_role INTO user_role;
  SELECT 'admin'::public.app_role INTO admin_role;
  RETURN user_role = admin_role;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '';