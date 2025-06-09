alter table public.addresses
add constraint unique_user_address_type unique (user_id, address_type);
