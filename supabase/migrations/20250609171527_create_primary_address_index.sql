-- Add constraint if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'unique_user_address_type' 
        AND conrelid = 'public.addresses'::regclass
    ) THEN
        ALTER TABLE public.addresses
        ADD CONSTRAINT unique_user_address_type UNIQUE (user_id, address_type);
    END IF;
END$$;
