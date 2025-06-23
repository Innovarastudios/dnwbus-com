-- Add door-to-door pickup address and special instructions fields to students table
alter table "public"."students" 
add column "door_to_door_pickup_address" text;

-- Add comments to explain the fields
comment on column "public"."students"."door_to_door_pickup_address" is 'The pickup address for door-to-door service if different from parent address';