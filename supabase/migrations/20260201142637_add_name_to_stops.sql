-- Add name column to stops table
ALTER TABLE public.stops
ADD COLUMN name character varying;

COMMENT ON COLUMN public.stops.name IS 'Optional friendly name for the stop (e.g., "Main Street Pickup")';
