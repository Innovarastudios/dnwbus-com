-- Simplify custom_access_token_hook to fix password recovery issues
-- This version prioritizes stability over features for auth flows

-- Drop the existing function
drop function if exists public.custom_access_token_hook(jsonb);

-- Create a minimal version that only adds roles for authenticated users
create function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
security definer
as $$
declare
  claims jsonb;
  user_role public.app_role;
begin
  -- Only process if we have a valid user_id and claims object
  if (event->>'user_id') is not null and 
     (event->>'user_id') != '' and 
     (event->'claims') is not null then
    
    -- Try to get the user role
    begin
      select role into user_role 
      from public.user_roles 
      where user_id = (event->>'user_id')::uuid;
      
      -- Only modify claims if we found a role
      if user_role is not null then
        claims := event->'claims';
        claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role));
        event := jsonb_set(event, '{claims}', claims);
      end if;
    exception
      when others then
        -- Silently ignore any errors and return original event
        null;
    end;
  end if;
  
  -- Always return the event (modified or original)
  return event;
end;
$$;

-- Set proper permissions
grant usage on schema public to supabase_auth_admin;
grant execute on function public.custom_access_token_hook to supabase_auth_admin;
revoke execute on function public.custom_access_token_hook from authenticated, anon, public;

-- Add helpful comment
comment on function public.custom_access_token_hook(jsonb) is 
'Minimal auth hook that only adds user_role to JWT claims for authenticated users. Does not interfere with password reset or other auth flows.';