-- ============================================================================
--  Transporte Turístico Elvin — esquema completo
--  Pegar en Supabase → SQL Editor → New query y ejecutar.
--
--  Es idempotente: se puede volver a ejecutar sin perder datos. Después,
--  ejecutar `seed.sql` si se quieren datos de ejemplo.
--
--  ℹ️  Este archivo es para montar un proyecto NUEVO. El que ya está en
--      producción se creó antes de que existiera y sus policies tienen otros
--      nombres ("vehicles public read" en vez de "vehicles_public_read", y el
--      rol `public` en vez de `anon`, que es equivalente). Ejecutar esto allí
--      no rompería nada, pero dejaría dos juegos de policies con el mismo
--      efecto. Para ese proyecto usar `migrations/`.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
--  Catálogo
-- ----------------------------------------------------------------------------

create table if not exists public.vehicles (
  id                 uuid primary key default gen_random_uuid(),
  slug               text not null unique,
  name               text not null,
  category           text not null default 'suv'
                     check (category in ('sedan', 'suv', 'minivan', 'bus')),
  capacity           integer not null default 4 check (capacity > 0),
  luggage            integer not null default 2 check (luggage >= 0),
  description_es     text,
  description_en     text,
  image_url          text,
  -- Tarifas de referencia. NULL = "consultar": el sitio oculta el precio en
  -- lugar de mostrar 0, que se leería como gratis.
  daily_rate         numeric(10, 2) check (daily_rate >= 0),
  transfer_base_rate numeric(10, 2) check (transfer_base_rate >= 0),
  active             boolean not null default true,
  sort_order         integer not null default 0,
  created_at         timestamptz not null default now()
);

create table if not exists public.tours (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,
  title_es         text not null,
  title_en         text not null,
  summary_es       text,
  summary_en       text,
  description_es   text,
  description_en   text,
  includes_es      text[] not null default '{}',
  includes_en      text[] not null default '{}',
  location         text,
  duration_hours   numeric(4, 1) check (duration_hours > 0),
  price_per_person numeric(10, 2) check (price_per_person >= 0),
  min_people       integer not null default 1 check (min_people > 0),
  image_url        text,
  active           boolean not null default true,
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now()
);

-- Tarifas de traslado punto a punto. Es la pregunta nº 1 del cliente
-- ("¿cuánto cuesta del aeropuerto a mi hotel?") y lo que el panel deja editar
-- sin tocar código.
create table if not exists public.transfer_routes (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,
  -- Origen y destino son nombres propios (aeropuertos, zonas hoteleras): se
  -- escriben igual en los dos idiomas, así que no se duplican por idioma.
  origin           text not null,
  destination      text not null,
  distance_km      integer check (distance_km >= 0),
  duration_minutes integer check (duration_minutes >= 0),
  -- Un precio por categoría de vehículo. NULL = esa categoría no se ofrece en
  -- esta ruta (un sedán no hace un grupo de 20 personas).
  price_sedan      numeric(10, 2) check (price_sedan >= 0),
  price_suv        numeric(10, 2) check (price_suv >= 0),
  price_minivan    numeric(10, 2) check (price_minivan >= 0),
  price_bus        numeric(10, 2) check (price_bus >= 0),
  note_es          text,
  note_en          text,
  -- Las destacadas son las que salen en la portada.
  featured         boolean not null default false,
  active           boolean not null default true,
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now()
);

create index if not exists transfer_routes_active_idx
  on public.transfer_routes (active, sort_order);

-- ----------------------------------------------------------------------------
--  Disponibilidad
-- ----------------------------------------------------------------------------

create table if not exists public.blocked_dates (
  id         uuid primary key default gen_random_uuid(),
  date       date not null,
  -- NULL = bloqueo global del negocio (feriado, día libre).
  -- Con vehículo = solo ese vehículo (mantenimiento).
  vehicle_id uuid references public.vehicles (id) on delete cascade,
  reason     text,
  created_at timestamptz not null default now()
);

-- Índices únicos parciales: no se puede bloquear dos veces el mismo día para
-- el mismo alcance. Son parciales porque `vehicle_id IS NULL` no colisiona en
-- un índice único normal.
create unique index if not exists blocked_dates_global_uniq
  on public.blocked_dates (date) where vehicle_id is null;

create unique index if not exists blocked_dates_vehicle_uniq
  on public.blocked_dates (date, vehicle_id) where vehicle_id is not null;

create index if not exists blocked_dates_date_idx on public.blocked_dates (date);

-- ----------------------------------------------------------------------------
--  Reservas
-- ----------------------------------------------------------------------------

create table if not exists public.bookings (
  id               uuid primary key default gen_random_uuid(),
  -- Código legible por teléfono: TE-8F3K2Q. Lo genera la app.
  code             text not null unique,
  service          text not null check (service in ('transfer', 'tour', 'daily_rental')),
  status           text not null default 'pending'
                   check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  customer_name    text not null,
  customer_email   text not null,
  customer_phone   text not null,
  service_date     date not null,
  -- Solo lo usa la renta por día (rango de fechas).
  end_date         date,
  service_time     time,
  passengers       integer not null default 1 check (passengers > 0),
  -- on delete set null: si se borra un vehículo, la reserva histórica se
  -- conserva. El panel además desactiva en vez de borrar.
  vehicle_id       uuid references public.vehicles (id) on delete set null,
  tour_id          uuid references public.tours (id) on delete set null,
  pickup_location  text,
  dropoff_location text,
  flight_number    text,
  notes            text,
  quoted_price     numeric(10, 2) check (quoted_price >= 0),
  admin_notes      text,
  locale           text not null default 'es' check (locale in ('es', 'en')),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint bookings_end_after_start check (end_date is null or end_date >= service_date)
);

create index if not exists bookings_status_date_idx on public.bookings (status, service_date);
create index if not exists bookings_vehicle_date_idx on public.bookings (vehicle_id, service_date);
create index if not exists bookings_created_idx on public.bookings (created_at desc);

-- `updated_at` al día sin depender de que la app se acuerde de mandarlo.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists bookings_touch_updated_at on public.bookings;
create trigger bookings_touch_updated_at
  before update on public.bookings
  for each row execute function public.touch_updated_at();

-- ============================================================================
--  Row Level Security
--
--  Catálogo  → lectura pública (solo lo activo), escritura con sesión.
--  Reservas  → ninguna policy para anónimos: nadie puede leer los datos de
--              otro cliente desde el navegador. Las crea el servidor con la
--              clave service_role, que salta RLS.
-- ============================================================================

alter table public.vehicles        enable row level security;
alter table public.tours           enable row level security;
alter table public.transfer_routes enable row level security;
alter table public.blocked_dates   enable row level security;
alter table public.bookings        enable row level security;

-- --- vehicles ---------------------------------------------------------------
drop policy if exists vehicles_public_read on public.vehicles;
create policy vehicles_public_read on public.vehicles
  for select to anon using (active);

drop policy if exists vehicles_auth_read on public.vehicles;
create policy vehicles_auth_read on public.vehicles
  for select to authenticated using (true);

drop policy if exists vehicles_auth_write on public.vehicles;
create policy vehicles_auth_write on public.vehicles
  for all to authenticated using (true) with check (true);

-- --- tours ------------------------------------------------------------------
drop policy if exists tours_public_read on public.tours;
create policy tours_public_read on public.tours
  for select to anon using (active);

drop policy if exists tours_auth_read on public.tours;
create policy tours_auth_read on public.tours
  for select to authenticated using (true);

drop policy if exists tours_auth_write on public.tours;
create policy tours_auth_write on public.tours
  for all to authenticated using (true) with check (true);

-- --- transfer_routes --------------------------------------------------------
drop policy if exists transfer_routes_public_read on public.transfer_routes;
create policy transfer_routes_public_read on public.transfer_routes
  for select to anon using (active);

drop policy if exists transfer_routes_auth_read on public.transfer_routes;
create policy transfer_routes_auth_read on public.transfer_routes
  for select to authenticated using (true);

drop policy if exists transfer_routes_auth_write on public.transfer_routes;
create policy transfer_routes_auth_write on public.transfer_routes
  for all to authenticated using (true) with check (true);

-- --- blocked_dates ----------------------------------------------------------
-- Lectura pública: el calendario del sitio necesita saber qué días pintar
-- como no disponibles. Un motivo ("mantenimiento") no es dato sensible.
drop policy if exists blocked_dates_public_read on public.blocked_dates;
create policy blocked_dates_public_read on public.blocked_dates
  for select to anon using (true);

drop policy if exists blocked_dates_auth_write on public.blocked_dates;
create policy blocked_dates_auth_write on public.blocked_dates
  for all to authenticated using (true) with check (true);

-- --- bookings ---------------------------------------------------------------
-- Sin policy para `anon`: con RLS activo, eso significa cero acceso.
drop policy if exists bookings_auth_read on public.bookings;
create policy bookings_auth_read on public.bookings
  for select to authenticated using (true);

drop policy if exists bookings_auth_write on public.bookings;
create policy bookings_auth_write on public.bookings
  for all to authenticated using (true) with check (true);

-- ============================================================================
--  Storage — bucket `media` para las fotos de vehículos y excursiones
-- ============================================================================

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
