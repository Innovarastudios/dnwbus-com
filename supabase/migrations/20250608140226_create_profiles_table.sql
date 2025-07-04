-- Create prefix enum type if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'prefix') THEN
        CREATE TYPE "public"."prefix" AS ENUM ('Mr', 'Mrs', 'Miss', 'Dr', 'Rabbi');
    END IF;
END$$;

-- Create profiles table if it doesn't exist
CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "id" uuid references auth.users on delete cascade not null,
    first_name character varying not null,
    last_name character varying not null,
    prefix prefix,
    phone_number character varying not null,
    primary key (id)
);

-- Enable row level security if not already enabled
ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;

-- Grant permissions (GRANT is idempotent by default)
GRANT DELETE ON TABLE "public"."profiles" TO "service_role";
GRANT INSERT ON TABLE "public"."profiles" TO "service_role";
GRANT REFERENCES ON TABLE "public"."profiles" TO "service_role";
GRANT SELECT ON TABLE "public"."profiles" TO "service_role";
GRANT TRIGGER ON TABLE "public"."profiles" TO "service_role";
GRANT TRUNCATE ON TABLE "public"."profiles" TO "service_role";
GRANT UPDATE ON TABLE "public"."profiles" TO "service_role";

-- Create policies if they don't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'profiles' 
        AND policyname = 'Enable all access for admins'
    ) THEN
        CREATE POLICY "Enable all access for admins"
        ON "public"."profiles"
        AS PERMISSIVE
        FOR ALL
        TO authenticated
        USING (( SELECT authorize_admin() AS authorize_admin));
    END IF;
END$$;

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'profiles' 
        AND policyname = 'Individuals can view their own profiles.'
    ) THEN
        CREATE POLICY "Individuals can view their own profiles."
        ON "public"."profiles"
        AS PERMISSIVE
        FOR ALL
        TO authenticated
        USING ( (select auth.uid()) = id );
    END IF;
END$$;