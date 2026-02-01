-- Create school_years table
create table if not exists public.school_years (
    id integer primary key,  -- The year itself (e.g., 2025)
    name text not null,      -- Display name (e.g., "2025-2026")
    is_active boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- Add trigger for updated_at
create trigger update_school_years_updated_at
before update on public.school_years
for each row
execute procedure public.update_updated_at_column();

-- Seed with 2025
insert into public.school_years (id, name, is_active)
values (2025, '2025-2026', true);

-- Enable RLS
alter table public.school_years enable row level security;

-- Everyone can read school_years
create policy "school_years_select_policy" on public.school_years
    for select to authenticated
    using (true);

-- Only admins can modify
create policy "school_years_admin_all_policy" on public.school_years
    for all to authenticated
    using (public.authorize_admin());

-- Grant access
grant select on public.school_years to authenticated;
grant all on public.school_years to authenticated;
