-- Add boolean field to track if door-to-door service was requested for this student
alter table "public"."students" 
add column "requested_door_to_door" boolean not null default false;

-- Add comment to explain the field
comment on column "public"."students"."requested_door_to_door" is 'Indicates whether door-to-door service was requested for this student during registration'; 