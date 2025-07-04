-- Debug Script for Supabase Auth Issues
-- Run these queries in your Supabase SQL Editor

-- 1. Check for any hooks on auth tables
SELECT 
    n.nspname as schema_name,
    c.relname as table_name,
    t.tgname as trigger_name,
    p.proname as function_name,
    t.tgenabled as is_enabled
FROM pg_trigger t
JOIN pg_class c ON t.tgrelid = c.oid
JOIN pg_namespace n ON c.relnamespace = n.oid
JOIN pg_proc p ON t.tgfoid = p.oid
WHERE n.nspname = 'auth'
ORDER BY n.nspname, c.relname, t.tgname;

-- 2. Check for any custom functions in auth schema
SELECT 
    n.nspname as schema_name,
    p.proname as function_name,
    pg_get_functiondef(p.oid) as function_definition
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'auth'
AND p.proname NOT IN (
    -- Exclude built-in Supabase auth functions
    'uid', 'role', 'email', 'jwt', 'session', 
    'refresh_token', 'access_token', 'user_id'
);

-- 3. Check for any RLS policies on auth tables
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE schemaname = 'auth';

-- 4. Check if there are any database webhooks
SELECT * FROM supabase_functions.hooks;

-- 5. Check auth configuration
SELECT * FROM auth.config;

-- 6. If you find problematic hooks/triggers, you can disable them temporarily:
-- Example (replace with actual trigger name):
-- ALTER TABLE auth.users DISABLE TRIGGER trigger_name;

-- 7. To re-enable after testing:
-- ALTER TABLE auth.users ENABLE TRIGGER trigger_name;