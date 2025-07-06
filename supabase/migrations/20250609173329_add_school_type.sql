-- 1. Create the school_type enum if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'school_type') THEN
        CREATE TYPE public.school_type AS ENUM ('Elementary', 'High School', 'Minyan');
    END IF;
END$$;

-- 2. Add the type column to the schools table if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'schools' 
        AND column_name = 'type'
    ) THEN
        ALTER TABLE public.schools ADD COLUMN type school_type;
    END IF;
END$$;

-- 3. Set default value if column exists
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'schools' 
        AND column_name = 'type'
    ) THEN
        ALTER TABLE public.schools ALTER COLUMN type SET DEFAULT 'Elementary';
    END IF;
END$$; 