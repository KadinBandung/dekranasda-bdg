-- Initial install. The transaction aborts on name collisions rather than adopting existing objects.
begin;

create table public.dekranasda_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table public.dekranasda_products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,120}$'),
  title text not null check (length(title) between 3 and 80),
  brand text not null check (length(brand) between 2 and 100),
  category text not null check (category in ('Fashion', 'Kriya', 'Kuliner')),
  price integer not null check (price between 0 and 999999999),
  description text not null default '' check (length(description) <= 1200),
  whatsapp text not null default '' check (whatsapp = '' or whatsapp ~ '^628[0-9]{7,11}$'),
  location text not null default '' check (length(location) <= 120),
  images text[] not null default '{}' check (cardinality(images) <= 4 and array_position(images, null) is null),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  check (status <> 'published' or (whatsapp <> '' and cardinality(images) > 0 and length(description) >= 10))
);

create index dekranasda_products_published_created on public.dekranasda_products(created_at desc) where status = 'published';

alter table public.dekranasda_admins enable row level security;
alter table public.dekranasda_products enable row level security;

revoke all on public.dekranasda_admins from public, anon, authenticated;
revoke all on public.dekranasda_products from public, anon, authenticated;
grant select on public.dekranasda_admins to authenticated;
grant select on public.dekranasda_products to anon;
grant select, insert, update on public.dekranasda_products to authenticated;

create policy dekranasda_admin_reads_own_membership on public.dekranasda_admins
for select to authenticated using (user_id = (select auth.uid()));

create policy dekranasda_public_reads_published on public.dekranasda_products
for select to anon, authenticated using (status = 'published');

create policy dekranasda_admin_manages_products on public.dekranasda_products
for all to authenticated
using (exists (select 1 from public.dekranasda_admins where user_id = (select auth.uid())))
with check (exists (select 1 from public.dekranasda_admins where user_id = (select auth.uid())));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('dekranasda-products', 'dekranasda-products', true, 3145728, array['image/webp']);

create policy dekranasda_admin_manages_images on storage.objects
for all to authenticated
using (bucket_id = 'dekranasda-products' and exists (select 1 from public.dekranasda_admins where user_id = (select auth.uid())))
with check (bucket_id = 'dekranasda-products' and exists (select 1 from public.dekranasda_admins where user_id = (select auth.uid())));

-- Restrict this bucket even when another app already has a broad permissive policy.
create policy dekranasda_storage_anon_guard on storage.objects
as restrictive for all to anon
using (bucket_id <> 'dekranasda-products')
with check (bucket_id <> 'dekranasda-products');

create policy dekranasda_storage_authenticated_guard on storage.objects
as restrictive for all to authenticated
using (bucket_id <> 'dekranasda-products' or exists (select 1 from public.dekranasda_admins where user_id = (select auth.uid())))
with check (bucket_id <> 'dekranasda-products' or exists (select 1 from public.dekranasda_admins where user_id = (select auth.uid())));

commit;
