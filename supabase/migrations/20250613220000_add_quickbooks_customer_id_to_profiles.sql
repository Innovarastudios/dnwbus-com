-- Add QuickBooks customer id field to profiles table
DO $$
BEGIN
  -- Add quickbooks_customer_id column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'profiles' 
    AND column_name = 'quickbooks_customer_id'
  ) THEN
    ALTER TABLE public.profiles
    ADD COLUMN quickbooks_customer_id text;
  END IF;
END $$;

COMMENT ON COLUMN public.profiles.quickbooks_customer_id IS 'ID of the matching customer in QuickBooks';
