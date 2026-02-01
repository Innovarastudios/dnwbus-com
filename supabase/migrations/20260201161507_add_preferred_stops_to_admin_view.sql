-- Update registrations_admin_view to include preferred stops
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
    -- Total cost calculation - prefer materialized pricing if available
    (
        select sum(
            case
                when s.requested_door_to_door then
                    coalesce(sro.price_units, ro.price_units) +
                    coalesce(
                        sro.door_to_door_price_per_student_units,
                        ro.door_to_door_price_per_student_units,
                        0
                    )
                else
                    coalesce(sro.price_units, ro.price_units)
            end
        )
        from students s
        join route_options ro on s.route_option_id = ro.id
        left join student_route_options sro on sro.student_id = s.id
        where s.registration_form_id = rf.id
    ) as total_cost_units,
    -- Registration status
    case
        when rf.submitted_at is not null then 'Submitted'
        when rf.payment_policy_accepted_at is not null then 'Payment Policy Accepted'
        when rf.terms_accepted_at is not null then 'Terms Accepted'
        else 'In Progress'
    end as status,
    -- Students array with materialized pricing and preferred stops
    (
        select jsonb_agg(
            jsonb_build_object(
                'id', s.id,
                'name', s.name,
                'age', s.age,
                'grade', s.grade,
                'school_name', sc.name,
                'school_id', s.school_id,
                'route_option_id', s.route_option_id,
                'route_option_name', coalesce(sro.name, ro.name),
                'door_to_door_requested', s.requested_door_to_door,
                'door_to_door_pickup_address', s.door_to_door_pickup_address,
                -- Materialized pricing fields
                'is_pricing_materialized', sro.id is not null,
                'price_units', coalesce(sro.price_units, ro.price_units),
                'price_currency', coalesce(sro.price_currency, ro.price_currency),
                'is_door_to_door_offered', coalesce(sro.is_door_to_door_offered, ro.is_door_to_door_offered),
                'door_to_door_price_per_family_units', coalesce(sro.door_to_door_price_per_family_units, ro.door_to_door_price_per_family_units),
                'door_to_door_price_per_student_units', coalesce(sro.door_to_door_price_per_student_units, ro.door_to_door_price_per_student_units),
                -- NEW: Preferred stops with details
                'preferred_stops', (
                    select jsonb_agg(
                        jsonb_build_object(
                            'route_run_id', sps.route_run_id,
                            'stop_id', sps.stop_id,
                            'stop_address', st.address,
                            'route_time', rr.route_time
                        )
                        order by rr.route_time
                    )
                    from student_preferred_stops sps
                    join stops st on sps.stop_id = st.id
                    join route_runs rr on sps.route_run_id = rr.id
                    where sps.student_id = s.id
                )
            ) order by s.id
        )
        from students s
        join schools sc on s.school_id = sc.id
        join route_options ro on s.route_option_id = ro.id
        left join student_route_options sro on sro.student_id = s.id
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

comment on view public.registrations_admin_view is 'Admin view of registrations with all related data including materialized pricing and preferred stops. Only accessible to admins.';

-- Grant only to authenticated (admins will be filtered by the view's WHERE clause)
-- Explicitly revoke from anon
revoke all on public.registrations_admin_view from anon;
grant select on public.registrations_admin_view to authenticated;
grant select on public.registrations_admin_view to service_role;
