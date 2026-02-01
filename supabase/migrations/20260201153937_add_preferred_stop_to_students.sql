-- Add preferred_stop_id column to students table
alter table "public"."students"
add column if not exists "preferred_stop_id" bigint;

-- Add foreign key constraint to stops table
alter table "public"."students"
add constraint students_preferred_stop_id_fkey
foreign key (preferred_stop_id)
references stops (id)
on update cascade
on delete set null;
