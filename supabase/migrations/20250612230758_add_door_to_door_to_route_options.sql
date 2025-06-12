-- Add door-to-door service fields to route_options table
alter table "public"."route_options" 
add column "is_door_to_door_offered" boolean not null default false,
add column "door_to_door_price_per_family_units" bigint null,
add column "door_to_door_price_per_student_units" bigint null;

-- Add comments to explain the fields
comment on column "public"."route_options"."is_door_to_door_offered" is 'Indicates whether door-to-door service is available for this route option';
comment on column "public"."route_options"."door_to_door_price_per_family_units" is 'Additional fee per family for door-to-door service (in cents)';
comment on column "public"."route_options"."door_to_door_price_per_student_units" is 'Additional fee per student for door-to-door service (in cents)'; 