-- Ensure all existing school_year values exist in school_years table
insert into public.school_years (id, name, is_active)
select distinct rf.school_year, rf.school_year || '-' || (rf.school_year + 1), false
from public.registration_forms rf
where rf.school_year not in (select id from public.school_years)
on conflict (id) do nothing;

-- Add foreign key constraint
alter table public.registration_forms
    add constraint registration_forms_school_year_fkey
    foreign key (school_year) references public.school_years(id);
