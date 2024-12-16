create or replace function public.authorize_admin()
returns boolean as $$
declare
  user_role public.app_role;
  admin_role public.app_role;
begin
  -- Fetch user role once and store it to reduce number of calls
  select (auth.jwt() ->> 'user_role')::public.app_role into user_role;
  select 'admin'::public.app_role into admin_role;
  return user_role = admin_role;
end;
$$ language plpgsql stable security definer set search_path = '';