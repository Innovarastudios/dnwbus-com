-- Fix custom_access_token_hook to handle unauthenticated flows (password reset, magic links)
-- This prevents "Hook requires authorization token" errors

-- Drop the existing function first to ensure clean replacement
drop function if exists public.custom_access_token_hook(jsonb);

-- Recreate with proper handling for unauthenticated flows
create function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
as $$
  declare
    claims jsonb;
    user_role public.app_role;
    user_id_str text;
  begin
    -- Get user_id from the event
    user_id_str := event->>'user_id';
    
    -- Check if user_id exists (it won't for password reset, magic links, etc.)
    if user_id_str is null or user_id_str = '' then
      -- Return the event unchanged for unauthenticated flows
      return event;
    end if;

    -- Fetch the user role in the user_roles table
    select role into user_role from public.user_roles where user_id = user_id_str::uuid;

    claims := event->'claims';

    if user_role is not null then
      -- Set the claim
      claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role));
    else
      claims := jsonb_set(claims, '{user_role}', 'null');
    end if;

    -- Update the 'claims' object in the original event
    event := jsonb_set(event, '{claims}', claims);

    -- Return the modified or original event
    return event;
  end;
$$;

-- Ensure proper permissions
grant usage on schema public to supabase_auth_admin;
grant execute on function public.custom_access_token_hook to supabase_auth_admin;
revoke execute on function public.custom_access_token_hook from authenticated, anon, public;