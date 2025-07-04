-- Add RLS policy to allow admins to unlock registrations by setting submitted_at to null
create policy "Admins can unlock registrations"
on public.registration_forms
for update
using (
  exists (
    select 1 
    from user_roles 
    where user_roles.user_id = auth.uid() 
    and user_roles.role = 'admin'
  )
)
with check (
  exists (
    select 1 
    from user_roles 
    where user_roles.user_id = auth.uid() 
    and user_roles.role = 'admin'
  )
);