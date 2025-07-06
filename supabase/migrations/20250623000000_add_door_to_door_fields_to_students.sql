-- Add door-to-door pickup address and special instructions fields to students table
DO $$
BEGIN
  -- Add door_to_door_pickup_address column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'students' 
    AND column_name = 'door_to_door_pickup_address'
  ) THEN
    ALTER TABLE public.students 
    ADD COLUMN door_to_door_pickup_address text;
  END IF;
END $$;

-- Add comments to explain the fields
COMMENT ON COLUMN public.students.door_to_door_pickup_address IS 'The pickup address for door-to-door service if different from parent address';