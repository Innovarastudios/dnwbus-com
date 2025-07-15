-- TEMPORARY: Disable RLS to test if that's the issue
-- WARNING: This is for debugging only! Re-enable after testing!

ALTER TABLE public.user_roles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;

-- Note: After testing, you MUST re-enable RLS with:
-- ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;