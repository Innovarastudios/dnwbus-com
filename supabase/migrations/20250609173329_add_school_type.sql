-- 1. Create the school_type enum
create type public.school_type as enum ('Elementary', 'High School', 'Minyan');

-- 2. Add the type column to the schools table
alter table public.schools add column type school_type;

-- 3. (Optional) If you want to set a default, uncomment the next line
alter table public.schools alter column type set default 'Elementary'; 