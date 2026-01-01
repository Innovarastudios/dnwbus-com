alter table public.addresses 
  alter column address_line1 drop not null,
  alter column city drop not null,
  alter column state drop not null,
  alter column zip drop not null,
  alter column country drop not null,
  alter column address_text drop not null,
  alter column latitude drop not null,
  alter column longitude drop not null,
  alter column address_type drop not null;