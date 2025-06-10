create table public.registration_forms (
    id bigint primary key generated always as identity,
    user_id uuid not null,
    school_year integer not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    submitted_at timestamptz,
    unique (user_id, school_year)
);

create or replace function public.update_updated_at_column()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language 'plpgsql';

create trigger update_registration_forms_updated_at
before update on public.registration_forms
for each row
execute procedure public.update_updated_at_column();

create type public.student_grade as enum (
    'Kindergarten',
    '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12',
    'Yeshiva'
);

create table public.students (
    id bigint primary key generated always as identity,
    registration_form_id bigint not null references public.registration_forms(id) on delete cascade,
    name text,
    age integer,
    grade public.student_grade,
    school_id bigint not null references public.schools(id) on delete cascade,
    route_option_id bigint not null references public.route_options(id) on delete cascade
);
