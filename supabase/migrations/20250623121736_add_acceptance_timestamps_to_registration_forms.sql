-- Add acceptance timestamp fields to registration_forms table
ALTER TABLE public.registration_forms
ADD COLUMN terms_accepted_at timestamptz,
ADD COLUMN payment_policy_accepted_at timestamptz;

-- Add comment to describe the fields
COMMENT ON COLUMN public.registration_forms.terms_accepted_at IS 'Timestamp when the user accepted the terms and conditions';
COMMENT ON COLUMN public.registration_forms.payment_policy_accepted_at IS 'Timestamp when the user acknowledged the payment policy';