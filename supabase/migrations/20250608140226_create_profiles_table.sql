-- Create prefix enum type
create type "public"."prefix" as enum ('Mr', 'Mrs', 'Miss', 'Dr', 'Rabbi');

-- Create profiles table
create table "public"."profiles" (
    "id" uuid references auth.users on delete cascade not null,
    first_name character varying not null,
    last_name character varying not null,
    prefix prefix,
    phone_number character varying not null,
    primary key (id)
);

alter table "public"."profiles" enable row level security;

grant delete on table "public"."profiles" to "service_role";
grant insert on table "public"."profiles" to "service_role";
grant references on table "public"."profiles" to "service_role";
grant select on table "public"."profiles" to "service_role";
grant trigger on table "public"."profiles" to "service_role";
grant truncate on table "public"."profiles" to "service_role";
grant update on table "public"."profiles" to "service_role";

create policy "Enable all access for admins"
on "public"."profiles"
as permissive
for all
to authenticated
using (( SELECT authorize_admin() AS authorize_admin));

create policy "Individuals can view their own profiles."
on "public"."profiles"
as permissive
for all
to authenticated
using ( (select auth.uid()) = id );