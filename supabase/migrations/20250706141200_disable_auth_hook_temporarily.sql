-- Temporarily disable the custom access token hook to fix password recovery
-- This is a temporary measure to allow password reset functionality to work

-- Drop the function to effectively disable the hook
drop function if exists public.custom_access_token_hook(jsonb);

-- Create a no-op function that just returns the event unchanged
create function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
as $$
begin
  -- Simply return the event unchanged
  -- This effectively disables the hook while keeping it configured
  return event;
end;
$$;

-- Set proper permissions
grant usage on schema public to supabase_auth_admin;
grant execute on function public.custom_access_token_hook to supabase_auth_admin;
revoke execute on function public.custom_access_token_hook from authenticated, anon, public;

-- Add comment explaining this is temporary
comment on function public.custom_access_token_hook(jsonb) is 
'TEMPORARY: No-op function to disable custom access token hook. This allows password recovery to work while we fix the underlying issue.';