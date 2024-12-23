create table
  "public"."school_route_options" (
    "school_id" bigint not null,
    "route_option_id" bigint not null,
    constraint school_route_options_pkey primary key (school_id,route_option_id),
    constraint school_route_options_school_id_fkey foreign key (school_id) references schools (id) on update cascade on delete cascade,
    constraint school_route_options_route_option_id_fkey foreign key (route_option_id) references route_options (id) on update cascade on delete cascade
  );


alter table "public"."school_route_options" enable row level security;

grant insert on table "public"."school_route_options" to "anon";
grant references on table "public"."school_route_options" to "anon";
grant select on table "public"."school_route_options" to "anon";
grant trigger on table "public"."school_route_options" to "anon";
grant truncate on table "public"."school_route_options" to "anon";
grant update on table "public"."school_route_options" to "anon";

grant delete on table "public"."school_route_options" to "authenticated";
grant insert on table "public"."school_route_options" to "authenticated";
grant references on table "public"."school_route_options" to "authenticated";
grant select on table "public"."school_route_options" to "authenticated";
grant trigger on table "public"."school_route_options" to "authenticated";
grant truncate on table "public"."school_route_options" to "authenticated";
grant update on table "public"."school_route_options" to "authenticated";

grant delete on table "public"."school_route_options" to "service_role";
grant insert on table "public"."school_route_options" to "service_role";
grant references on table "public"."school_route_options" to "service_role";
grant select on table "public"."school_route_options" to "service_role";
grant trigger on table "public"."school_route_options" to "service_role";
grant truncate on table "public"."school_route_options" to "service_role";
grant update on table "public"."school_route_options" to "service_role";

create policy "Enable all access for admins"
on "public"."school_route_options"
as permissive
for all
to authenticated
using (( SELECT authorize_admin() AS authorize_admin));


create policy "Enable read access for all users"
on "public"."school_route_options"
as permissive
for select
to authenticated
using (true);