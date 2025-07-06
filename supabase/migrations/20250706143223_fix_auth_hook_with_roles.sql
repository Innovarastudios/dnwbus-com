-- Fix custom_access_token_hook to properly handle both auth flows AND add user roles
-- This version ensures admin access works while not breaking password reset

-- Drop the existing function
drop function if exists public.custom_access_token_hook(jsonb);

-- Create the proper version that handles all cases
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
begin
  -- Extract user_id from the event
  user_id_str := event->>'user_id';
  
  -- If no user_id, return unchanged (for password reset, etc)
  if user_id_str is null or user_id_str = '' then
    return event;
  end if;
  
  -- Get or initialize the claims object
  claims := coalesce(event->'claims', '{}'::jsonb);
  
  -- Try to fetch the user's role
  begin
    select role into user_role 
    from public.user_roles 
    where user_id = user_id_str::uuid;
    
    -- Add the role to claims
    if user_role is not null then
      claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role));
    else
      -- Set null if no role found
      claims := jsonb_set(claims, '{user_role}', 'null'::jsonb);
    end if;
    
    -- Update the event with the modified claims
    event := jsonb_set(event, '{claims}', claims);
    
  exception
    when others then
      -- Log the error but don't fail the auth flow
      raise notice 'Error in custom_access_token_hook: %', sqlerrm;
      -- Return original event on error
      return event;
  end;
  
  return event;
end;
$$;

-- Ensure proper permissions
grant usage on schema public to supabase_auth_admin;
grant execute on function public.custom_access_token_hook to supabase_auth_admin;
revoke execute on function public.custom_access_token_hook from authenticated, anon, public;

-- Add helpful comment
comment on function public.custom_access_token_hook(jsonb) is 
'Adds user_role to JWT claims for authenticated users. Handles all auth flows gracefully including password reset.';