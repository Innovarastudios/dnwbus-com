-- Update the registrations_admin_view to include school_year_name from school_years table
-- Need to drop and recreate because we're adding a new column
drop view if exists public.registrations_admin_view;

create view public.registrations_admin_view as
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

-- Grant access to authenticated users
grant select on public.registrations_admin_view to authenticated;
