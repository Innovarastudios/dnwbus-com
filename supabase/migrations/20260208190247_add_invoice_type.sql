-- Add invoice_type column to distinguish between deposit and monthly invoices
ALTER TABLE public.invoices
ADD COLUMN invoice_type text NOT NULL DEFAULT 'monthly';

-- Add check constraint for valid values
ALTER TABLE public.invoices
ADD CONSTRAINT invoices_invoice_type_check
CHECK (invoice_type IN ('deposit', 'monthly'));

-- Update existing invoices: first invoice per registration (by date) is the deposit
-- This matches the current behavior where deposit is assumed to be first
WITH ranked_invoices AS (
  SELECT id, ROW_NUMBER() OVER (
    PARTITION BY registration_form_id
    ORDER BY invoice_date ASC
  ) as rn
  FROM public.invoices
)
UPDATE public.invoices
SET invoice_type = 'deposit'
WHERE id IN (SELECT id FROM ranked_invoices WHERE rn = 1);

-- Add index for filtering by invoice type
CREATE INDEX idx_invoices_invoice_type ON public.invoices(invoice_type);
