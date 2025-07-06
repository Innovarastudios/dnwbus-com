-- Add acceptance timestamp fields to registration_forms table
DO $$
BEGIN
  -- Add terms_accepted_at column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'registration_forms' 
    AND column_name = 'terms_accepted_at'
  ) THEN
    ALTER TABLE public.registration_forms
    ADD COLUMN terms_accepted_at timestamptz;
  END IF;

  -- Add payment_policy_accepted_at column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'registration_forms' 
    AND column_name = 'payment_policy_accepted_at'
  ) THEN
    ALTER TABLE public.registration_forms
    ADD COLUMN payment_policy_accepted_at timestamptz;
  END IF;
END $$;

-- Add comment to describe the fields
COMMENT ON COLUMN public.registration_forms.terms_accepted_at IS 'Timestamp when the user accepted the terms and conditions';
COMMENT ON COLUMN public.registration_forms.payment_policy_accepted_at IS 'Timestamp when the user acknowledged the payment policy';