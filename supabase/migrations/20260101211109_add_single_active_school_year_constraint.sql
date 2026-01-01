-- Ensure only one school year can be active at a time
-- This partial unique index only includes rows where is_active = true
create unique index if not exists school_years_single_active_idx
    on public.school_years (is_active)
    where is_active = true;
