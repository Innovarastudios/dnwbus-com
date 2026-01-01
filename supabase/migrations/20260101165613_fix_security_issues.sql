-- Fix security issues flagged by Supabase linter

-- ============================================================================
-- 1. Enable RLS on registration_forms and students tables
-- ============================================================================

alter table public.registration_forms enable row level security;
alter table public.students enable row level security;

-- ============================================================================
-- 2. Add RLS policies for registration_forms
-- ============================================================================

-- Users can view their own registration forms
create policy "Users can view own registration forms"
on public.registration_forms
for select
to authenticated
using (user_id = auth.uid());

-- Users can insert their own registration forms
create policy "Users can insert own registration forms"
on public.registration_forms
for insert
to authenticated
with check (user_id = auth.uid());

-- Users can update their own registration forms (if not submitted)
create policy "Users can update own unsubmitted registration forms"
on public.registration_forms
for update
to authenticated
using (user_id = auth.uid() and submitted_at is null)
with check (user_id = auth.uid());

-- Admins can view all registration forms
create policy "Admins can view all registration forms"
on public.registration_forms
for select
to authenticated
using (
    exists (
        select 1 from user_roles
        where user_roles.user_id = auth.uid()
        and user_roles.role = 'admin'
    )
);

-- Admins can update all registration forms (policy already exists: "Admins can unlock registrations")

-- ============================================================================
-- 3. Add RLS policies for students
-- ============================================================================

-- Users can view their own students (via registration form ownership)
create policy "Users can view own students"
on public.students
for select
to authenticated
using (
    exists (
        select 1 from registration_forms rf
        where rf.id = students.registration_form_id
        and rf.user_id = auth.uid()
    )
);

-- Users can insert students to their own registration forms
create policy "Users can insert own students"
on public.students
for insert
to authenticated
with check (
    exists (
        select 1 from registration_forms rf
        where rf.id = registration_form_id
        and rf.user_id = auth.uid()
        and rf.submitted_at is null
    )
);

-- Users can update their own students (if registration not submitted)
create policy "Users can update own students"
on public.students
for update
to authenticated
using (
    exists (
        select 1 from registration_forms rf
        where rf.id = students.registration_form_id
        and rf.user_id = auth.uid()
        and rf.submitted_at is null
    )
)
with check (
    exists (
        select 1 from registration_forms rf
        where rf.id = registration_form_id
        and rf.user_id = auth.uid()
        and rf.submitted_at is null
    )
);

-- Users can delete their own students (if registration not submitted)
create policy "Users can delete own students"
on public.students
for delete
to authenticated
using (
    exists (
        select 1 from registration_forms rf
        where rf.id = students.registration_form_id
        and rf.user_id = auth.uid()
        and rf.submitted_at is null
    )
);

-- Admins can view all students
create policy "Admins can view all students"
on public.students
for select
to authenticated
using (
    exists (
        select 1 from user_roles
        where user_roles.user_id = auth.uid()
        and user_roles.role = 'admin'
    )
);

-- Admins can update all students
create policy "Admins can update all students"
on public.students
for update
to authenticated
using (
    exists (
        select 1 from user_roles
        where user_roles.user_id = auth.uid()
        and user_roles.role = 'admin'
    )
);

-- ============================================================================
-- 4. Fix views to not expose auth.users to anon
-- Revoke anon access and recreate with security_invoker = true
-- ============================================================================

-- Revoke any anon access that might exist
revoke all on public.user_admin_view from anon;
revoke all on public.registrations_admin_view from anon;

-- Recreate user_admin_view with security_invoker
drop view if exists public.user_admin_view;
create view public.user_admin_view
with (security_invoker = true)
as
select
    u.id,
    u.email,
    p.first_name,
    p.last_name,
    p.prefix,
    p.phone_number,
    p.quickbooks_customer_id,
    coalesce(array_agg(ur.role) filter (where ur.role is not null), '{}') as roles
from auth.users u
left join public.profiles p on p.id = u.id
left join public.user_roles ur on ur.user_id = u.id
where exists (
    select 1 from user_roles
    where user_roles.user_id = auth.uid()
    and user_roles.role = 'admin'
)
group by u.id, u.email, p.first_name, p.last_name, p.prefix, p.phone_number, p.quickbooks_customer_id;

comment on view public.user_admin_view is 'Admin view of users, profiles, and roles. Only accessible to admins.';

-- Grant only to authenticated (admins will be filtered by the view's WHERE clause)
grant select on public.user_admin_view to authenticated;
grant select on public.user_admin_view to service_role;

-- Recreate registrations_admin_view with security_invoker
drop view if exists public.registrations_admin_view;
create view public.registrations_admin_view
with (security_invoker = true)
as
select
    rf.id,
    rf.user_id,
    rf.school_year,
    sy.name as school_year_name,
    rf.created_at,
    rf.updated_at,
    rf.submitted_at,
    rf.terms_accepted_at,
    rf.payment_policy_accepted_at,
    -- Parent information from profiles and auth.users
    p.first_name as parent_first_name,
    p.last_name as parent_last_name,
    u.email as parent_email,
    p.phone_number as parent_phone,
    concat(p.first_name, ' ', p.last_name) as parent_full_name,
    -- Count of students
    (select count(*) from students s where s.registration_form_id = rf.id) as student_count,
    -- Total cost calculation
    (
        select sum(
            case
                when s.requested_door_to_door then
                    ro.price_units +
                    coalesce(ro.door_to_door_price_per_student_units, 0)
                else
                    ro.price_units
            end
        )
        from students s
        join route_options ro on s.route_option_id = ro.id
        where s.registration_form_id = rf.id
    ) as total_cost_units,
    -- Registration status
    case
        when rf.submitted_at is not null then 'Submitted'
        when rf.payment_policy_accepted_at is not null then 'Payment Policy Accepted'
        when rf.terms_accepted_at is not null then 'Terms Accepted'
        else 'In Progress'
    end as status,
    -- Students array
    (
        select jsonb_agg(
            jsonb_build_object(
                'id', s.id,
                'name', s.name,
                'age', s.age,
                'grade', s.grade,
                'school_name', sc.name,
                'route_option_name', ro.name,
                'door_to_door_requested', s.requested_door_to_door,
                'door_to_door_pickup_address', s.door_to_door_pickup_address
            ) order by s.id
        )
        from students s
        join schools sc on s.school_id = sc.id
        join route_options ro on s.route_option_id = ro.id
        where s.registration_form_id = rf.id
    ) as students
from registration_forms rf
join profiles p on rf.user_id = p.id
join auth.users u on rf.user_id = u.id
join school_years sy on rf.school_year = sy.id
where exists (
    select 1
    from user_roles
    where user_id = auth.uid()
    and role = 'admin'
);

comment on view public.registrations_admin_view is 'Admin view of registrations with all related data. Only accessible to admins.';

-- Grant only to authenticated (admins will be filtered by the view's WHERE clause)
grant select on public.registrations_admin_view to authenticated;
grant select on public.registrations_admin_view to service_role;
