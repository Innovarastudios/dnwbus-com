-- Add door-to-door service fields to route_options table
DO $$
BEGIN
  -- Add is_door_to_door_offered column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'route_options' 
    AND column_name = 'is_door_to_door_offered'
  ) THEN
    ALTER TABLE public.route_options 
    ADD COLUMN is_door_to_door_offered boolean NOT NULL DEFAULT true;
  END IF;

  -- Add door_to_door_price_per_family_units column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'route_options' 
    AND column_name = 'door_to_door_price_per_family_units'
  ) THEN
    ALTER TABLE public.route_options 
    ADD COLUMN door_to_door_price_per_family_units bigint NULL;
  END IF;

  -- Add door_to_door_price_per_student_units column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'route_options' 
    AND column_name = 'door_to_door_price_per_student_units'
  ) THEN
    ALTER TABLE public.route_options 
    ADD COLUMN door_to_door_price_per_student_units bigint NULL;
  END IF;
END $$;

-- Add comments to explain the fields
COMMENT ON COLUMN public.route_options.is_door_to_door_offered IS 'Indicates whether door-to-door service is available for this route option';
COMMENT ON COLUMN public.route_options.door_to_door_price_per_family_units IS 'Additional fee per family for door-to-door service (in cents)';
COMMENT ON COLUMN public.route_options.door_to_door_price_per_student_units IS 'Additional fee per student for door-to-door service (in cents)'; 