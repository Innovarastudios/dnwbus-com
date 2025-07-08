-- Update user_admin_view to include quickbooks_customer_id from profiles table

-- Drop the existing view first
DROP VIEW IF EXISTS public.user_admin_view;

-- Recreate the view with the new column
CREATE VIEW public.user_admin_view AS
SELECT
  u.id,
  u.email,
  p.first_name,
  p.last_name,
  p.prefix,
  p.phone_number,
  p.quickbooks_customer_id,
  COALESCE(array_agg(ur.role) FILTER (WHERE ur.role IS NOT NULL), '{}') AS roles
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
LEFT JOIN public.user_roles ur ON ur.user_id = u.id
GROUP BY u.id, u.email, p.first_name, p.last_name, p.prefix, p.phone_number, p.quickbooks_customer_id;

COMMENT ON VIEW public.user_admin_view IS 'Admin view of users, profiles, and roles.';

-- Grant permissions (idempotent - grants are automatically replaced)
GRANT SELECT ON public.user_admin_view TO authenticated;
GRANT SELECT ON public.user_admin_view TO service_role;