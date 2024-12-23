create table
  "public"."route_option_entitlements" (
    "route_option_id" bigint not null,
    "route_run_id" bigint not null,
    constraint route_option_entitlements_pkey primary key (route_option_id,route_run_id),
    constraint route_option_entitlements_route_option_id_fkey foreign key (route_option_id) references route_options (id) on update cascade on delete cascade,
    constraint route_option_entitlements_route_run_id_fkey foreign key (route_run_id) references route_runs (id) on update cascade on delete cascade
  );


alter table "public"."route_option_entitlements" enable row level security;

grant insert on table "public"."route_option_entitlements" to "anon";
grant references on table "public"."route_option_entitlements" to "anon";
grant select on table "public"."route_option_entitlements" to "anon";
grant trigger on table "public"."route_option_entitlements" to "anon";
grant truncate on table "public"."route_option_entitlements" to "anon";
grant update on table "public"."route_option_entitlements" to "anon";

grant delete on table "public"."route_option_entitlements" to "authenticated";
grant insert on table "public"."route_option_entitlements" to "authenticated";
grant references on table "public"."route_option_entitlements" to "authenticated";
grant select on table "public"."route_option_entitlements" to "authenticated";
grant trigger on table "public"."route_option_entitlements" to "authenticated";
grant truncate on table "public"."route_option_entitlements" to "authenticated";
grant update on table "public"."route_option_entitlements" to "authenticated";

grant delete on table "public"."route_option_entitlements" to "service_role";
grant insert on table "public"."route_option_entitlements" to "service_role";
grant references on table "public"."route_option_entitlements" to "service_role";
grant select on table "public"."route_option_entitlements" to "service_role";
grant trigger on table "public"."route_option_entitlements" to "service_role";
grant truncate on table "public"."route_option_entitlements" to "service_role";
grant update on table "public"."route_option_entitlements" to "service_role";

create policy "Enable all access for admins"
on "public"."route_option_entitlements"
as permissive
for all
to authenticated
using (( SELECT authorize_admin() AS authorize_admin));


create policy "Enable read access for all users"
on "public"."route_option_entitlements"
as permissive
for select
to authenticated
using (true);