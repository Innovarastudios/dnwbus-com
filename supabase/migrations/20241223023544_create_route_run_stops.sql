create table
  "public"."route_run_stops" (
    "route_run_id" bigint not null,
    "position" integer not null,
    "stop_id" bigint not null,
    constraint route_run_stops_pkey primary key (route_run_id, position),
    constraint route_run_stops_route_run_id_fkey foreign key (route_run_id) references route_runs (id) on update cascade on delete cascade,
    constraint route_run_stops_stop_id_fkey foreign key (stop_id) references stops (id) on update cascade on delete cascade,
    unique (route_run_id, position)
  );

  
alter table "public"."route_run_stops" enable row level security;

grant insert on table "public"."route_run_stops" to "anon";
grant references on table "public"."route_run_stops" to "anon";
grant select on table "public"."route_run_stops" to "anon";
grant trigger on table "public"."route_run_stops" to "anon";
grant truncate on table "public"."route_run_stops" to "anon";
grant update on table "public"."route_run_stops" to "anon";

grant delete on table "public"."route_run_stops" to "authenticated";
grant insert on table "public"."route_run_stops" to "authenticated";
grant references on table "public"."route_run_stops" to "authenticated";
grant select on table "public"."route_run_stops" to "authenticated";
grant trigger on table "public"."route_run_stops" to "authenticated";
grant truncate on table "public"."route_run_stops" to "authenticated";
grant update on table "public"."route_run_stops" to "authenticated";

grant delete on table "public"."route_run_stops" to "service_role";
grant insert on table "public"."route_run_stops" to "service_role";
grant references on table "public"."route_run_stops" to "service_role";
grant select on table "public"."route_run_stops" to "service_role";
grant trigger on table "public"."route_run_stops" to "service_role";
grant truncate on table "public"."route_run_stops" to "service_role";
grant update on table "public"."route_run_stops" to "service_role";

create policy "Enable all access for admins"
on "public"."route_run_stops"
as permissive
for all
to authenticated
using (( SELECT authorize_admin() AS authorize_admin));


create policy "Enable read access for all users"
on "public"."route_run_stops"
as permissive
for select
to authenticated
using (true);