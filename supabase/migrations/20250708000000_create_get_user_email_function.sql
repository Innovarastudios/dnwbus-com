-- Create function to get user email from auth.users
-- This is needed because we can't directly join public.profiles with auth.users in queries

CREATE OR REPLACE FUNCTION public.get_user_email(user_id uuid)
RETURNS TABLE(email text)
LANGUAGE sql
SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT email::text 
  FROM auth.users 
  WHERE id = user_id;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.get_user_email(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_email(uuid) TO service_role;

COMMENT ON FUNCTION public.get_user_email(uuid) IS 'Gets the email address for a user from auth.users table';