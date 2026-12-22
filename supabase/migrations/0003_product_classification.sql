-- Explicit merchandising labels. Existing products remain unclassified until
-- the business assigns these flags.
alter table public.products
  add column if not exists is_new boolean not null default false,
  add column if not exists is_bestseller boolean not null default false;
