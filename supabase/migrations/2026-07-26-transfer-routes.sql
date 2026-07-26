-- ============================================================================
--  Migración: tarifas de traslado punto a punto
--
--  El proyecto de Supabase ya está creado y con datos, así que esta migración
--  añade SOLO lo nuevo. Es lo que hay que ejecutar en el proyecto en
--  producción (SQL Editor → New query). `schema.sql` ya la incluye: quien
--  monte el proyecto desde cero no necesita ejecutar esto.
--
--  No borra ni modifica nada existente.
-- ============================================================================

create table if not exists public.transfer_routes (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,
  origin           text not null,
  destination      text not null,
  distance_km      integer check (distance_km >= 0),
  duration_minutes integer check (duration_minutes >= 0),
  price_sedan      numeric(10, 2) check (price_sedan >= 0),
  price_suv        numeric(10, 2) check (price_suv >= 0),
  price_minivan    numeric(10, 2) check (price_minivan >= 0),
  price_bus        numeric(10, 2) check (price_bus >= 0),
  note_es          text,
  note_en          text,
  featured         boolean not null default false,
  active           boolean not null default true,
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now()
);

create index if not exists transfer_routes_active_idx
  on public.transfer_routes (active, sort_order);

alter table public.transfer_routes enable row level security;

drop policy if exists transfer_routes_public_read on public.transfer_routes;
create policy transfer_routes_public_read on public.transfer_routes
  for select to anon using (active);

drop policy if exists transfer_routes_auth_read on public.transfer_routes;
create policy transfer_routes_auth_read on public.transfer_routes
  for select to authenticated using (true);

drop policy if exists transfer_routes_auth_write on public.transfer_routes;
create policy transfer_routes_auth_write on public.transfer_routes
  for all to authenticated using (true) with check (true);

-- El panel sube fotos al bucket `media`; si el proyecto se creó antes de que
-- existiera esa función, estas líneas lo dejan listo.
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists media_public_read on storage.objects;
create policy media_public_read on storage.objects
  for select to anon, authenticated using (bucket_id = 'media');

drop policy if exists media_auth_insert on storage.objects;
create policy media_auth_insert on storage.objects
  for insert to authenticated with check (bucket_id = 'media');

drop policy if exists media_auth_update on storage.objects;
create policy media_auth_update on storage.objects
  for update to authenticated using (bucket_id = 'media');

drop policy if exists media_auth_delete on storage.objects;
create policy media_auth_delete on storage.objects
  for delete to authenticated using (bucket_id = 'media');
