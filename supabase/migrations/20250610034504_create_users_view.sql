-- Create a view that joins auth.users, public.profiles, and public.user_roles
-- Exposes: id, email, first_name, last_name, prefix, phone_number, roles (array)

create or replace view public.user_admin_view as
select
  u.id,
  u.email,
  p.first_name,
  p.last_name,
  p.prefix,
  p.phone_number,
  coalesce(array_agg(ur.role) filter (where ur.role is not null), '{}') as roles
from auth.users u
left join public.profiles p on p.id = u.id
left join public.user_roles ur on ur.user_id = u.id
group by u.id, u.email, p.first_name, p.last_name, p.prefix, p.phone_number;

comment on view public.user_admin_view is 'Admin view of users, profiles, and roles.';


grant select on public.user_admin_view to authenticated;
grant select on public.user_admin_view to service_role;