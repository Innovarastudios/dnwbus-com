-- inserts a row into public.profiles
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, first_name, last_name, prefix, phone_number)
  values (
    new.id, 
    new.raw_user_meta_data ->> 'first_name', 
    new.raw_user_meta_data ->> 'last_name', 
    case 
      when (new.raw_user_meta_data ->> 'prefix') = '' or (new.raw_user_meta_data ->> 'prefix') is null 
      then null 
      else (new.raw_user_meta_data ->> 'prefix')::public.prefix 
    end,
    new.raw_user_meta_data ->> 'phone_number'
  );
  return new;
end;
$$;

-- trigger the function every time a user is created
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();