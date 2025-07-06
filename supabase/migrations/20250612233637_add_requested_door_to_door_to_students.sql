-- Add boolean field to track if door-to-door service was requested for this student
DO $$
BEGIN
  -- Add requested_door_to_door column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'students' 
    AND column_name = 'requested_door_to_door'
  ) THEN
    ALTER TABLE public.students 
    ADD COLUMN requested_door_to_door boolean NOT NULL DEFAULT false;
  END IF;
END $$;

-- Add comment to explain the field
COMMENT ON COLUMN public.students.requested_door_to_door IS 'Indicates whether door-to-door service was requested for this student during registration'; 