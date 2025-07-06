-- Create a view that joins auth.users, public.profiles, and public.user_roles
-- Exposes: id, email, first_name, last_name, prefix, phone_number, roles (array)

CREATE OR REPLACE VIEW public.user_admin_view AS
SELECT
  u.id,
  u.email,
  p.first_name,
  p.last_name,
  p.prefix,
  p.phone_number,
  COALESCE(array_agg(ur.role) FILTER (WHERE ur.role IS NOT NULL), '{}') AS roles
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
LEFT JOIN public.user_roles ur ON ur.user_id = u.id
GROUP BY u.id, u.email, p.first_name, p.last_name, p.prefix, p.phone_number;

COMMENT ON VIEW public.user_admin_view IS 'Admin view of users, profiles, and roles.';

-- Grant permissions (idempotent - grants are automatically replaced)
GRANT SELECT ON public.user_admin_view TO authenticated;
GRANT SELECT ON public.user_admin_view TO service_role;