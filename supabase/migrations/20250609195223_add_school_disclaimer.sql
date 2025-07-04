-- Add disclaimer column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'schools' 
        AND column_name = 'disclaimer'
    ) THEN
        ALTER TABLE public.schools ADD COLUMN disclaimer text;
    END IF;
END$$;
