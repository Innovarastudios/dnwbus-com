# Fix for "Hook requires authorization token" Error

This error occurs when there's a database hook or trigger in your Supabase project that's interfering with the auth operations. Here's how to fix it:

## Immediate Steps to Debug

### 1. Run Debug Queries in Supabase SQL Editor

Go to your Supabase Dashboard → SQL Editor and run the queries from `debug-auth-hooks.sql`. This will show you:
- Any triggers on auth tables
- Custom functions in the auth schema
- RLS policies that might be blocking operations

### 2. Check Supabase Logs

1. Go to **Logs** → **Postgres Logs**
2. Filter by time when you got the error
3. Look for any error messages related to triggers or functions

### 3. Common Causes and Solutions

#### Cause 1: Custom Trigger on auth.users Table

If you find a trigger like `on_auth_user_created` or similar:

```sql
-- Temporarily disable the trigger
ALTER TABLE auth.users DISABLE TRIGGER your_trigger_name;

-- Test if password reset works now
-- If it works, you need to fix the trigger

-- To re-enable:
ALTER TABLE auth.users ENABLE TRIGGER your_trigger_name;
```

#### Cause 2: Row Level Security (RLS) Policy

If there's a restrictive RLS policy:

```sql
-- Check policies
SELECT * FROM pg_policies WHERE schemaname = 'auth';

-- If you find a problematic policy, you may need to modify it
```

#### Cause 3: Database Webhook/Hook

Some projects have webhooks that trigger on auth events:

```sql
-- Check for webhooks
SELECT * FROM supabase_functions.hooks;

-- If you find one, check its configuration
```

## Permanent Fix Options

### Option 1: Fix the Hook (Recommended)

If you find a problematic hook/trigger, examine what it's trying to do:

1. **If it's creating a profile**: Make sure it handles cases where the user already exists
2. **If it's logging**: Ensure it doesn't require authentication context
3. **If it's syncing data**: Make sure it handles all edge cases

Example fix for a common profile creation trigger:

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- Check if profile already exists before inserting
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = new.id) THEN
    INSERT INTO public.profiles (id, email, created_at)
    VALUES (new.id, new.email, now())
    ON CONFLICT (id) DO NOTHING; -- Handle race conditions
  END IF;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Option 2: Use Supabase Admin API (Requires Service Role Key)

If you can't fix the hook immediately, use the Admin API:

1. Add `SUPABASE_SERVICE_ROLE_KEY` to your environment variables
2. Create a custom API endpoint that uses the service role client
3. This bypasses RLS and hooks

### Option 3: Temporary Workaround

While you fix the issue, you can:

1. **Manual Password Reset**: 
   - Go to Supabase Dashboard → Authentication → Users
   - Find the user and click "Send recovery email" manually

2. **Provide Alternative Contact**:
   - Update the error message to direct users to contact support
   - Handle password resets manually until fixed

## Testing the Fix

After making changes:

1. Clear your browser cache
2. Test password reset with a test account
3. Check Supabase logs for any new errors
4. Test both magic link and password reset

## Prevention

To prevent this in the future:

1. **Always test auth flows** after adding database triggers
2. **Use SECURITY DEFINER** wisely in functions
3. **Handle edge cases** in triggers (user already exists, null values, etc.)
4. **Monitor auth logs** regularly

## If Nothing Works

Contact Supabase support with:
- Your project reference ID
- The exact error message
- Results from the debug queries
- Any custom triggers/functions you've added

They can help identify the specific hook causing issues.