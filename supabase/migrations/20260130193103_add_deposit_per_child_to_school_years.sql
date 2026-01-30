-- Add configurable deposit per child to school_years (replaces hardcoded $100)
ALTER TABLE public.school_years
    ADD COLUMN deposit_per_child_units integer NOT NULL DEFAULT 10000;
