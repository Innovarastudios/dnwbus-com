-- Enhanced fix for custom_access_token_hook to properly handle all auth flows
-- This ensures password reset, magic links, and other auth flows work correctly

-- Drop the existing function first
drop function if exists public.custom_access_token_hook(jsonb);

-- Recreate with comprehensive handling for all auth flows
create function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
security definer
as $$
declare
  claims jsonb;
  user_role public.app_role;
  user_id_str text;
  flow_type text;
begin
  -- Get the flow type to handle different auth scenarios
  flow_type := event->>'flow_type';
  
  -- Get user_id from the event
  user_id_str := event->>'user_id';
  
  -- For flows that don't have a user_id yet (password reset, signup, etc.)
  -- or when user_id is explicitly null/empty, return the event unchanged
  if user_id_str is null or user_id_str = '' or user_id_str = 'null' then
    return event;
  end if;
  
  -- For password recovery flow specifically, check if we're in the initial request
  if flow_type = 'recovery' and (event->'claims') is null then
    return event;
  end if;

  -- Try to fetch the user role, but handle it gracefully if it fails
  begin
    select role into user_role from public.user_roles where user_id = user_id_str::uuid;
  exception
    when others then
      -- If we can't fetch the role (user might not exist yet), continue without it
      user_role := null;
  end;

  -- Get or initialize claims
  claims := coalesce(event->'claims', '{}'::jsonb);

  -- Set the user_role claim
  if user_role is not null then
    claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role));
  else
    claims := jsonb_set(claims, '{user_role}', 'null'::jsonb);
  end if;

  -- Update the 'claims' object in the event
  event := jsonb_set(event, '{claims}', claims);

  -- Return the modified event
  return event;
exception
  when others then
    -- If anything goes wrong, return the original event to not break auth flows
    return event;
end;
$$;

-- Ensure proper permissions
grant usage on schema public to supabase_auth_admin;
grant execute on function public.custom_access_token_hook to supabase_auth_admin;
revoke execute on function public.custom_access_token_hook from authenticated, anon, public;

-- Add comment for documentation
comment on function public.custom_access_token_hook(jsonb) is 
'Custom hook for Supabase Auth that adds user_role to JWT claims. Handles all auth flows including password reset, magic links, and signup.';