-- Add QuickBooks customer id field to profiles table
alter table "public"."profiles"
  add column quickbooks_customer_id text;

comment on column "public"."profiles"."quickbooks_customer_id" is 'ID of the matching customer in QuickBooks';
