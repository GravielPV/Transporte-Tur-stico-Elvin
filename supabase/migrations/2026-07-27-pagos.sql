-- ============================================================================
--  Migración: comprobantes de pago y caducidad del apartado
--
--  Flujo del negocio:
--    1. El cliente reserva  -> status 'pending', payment_status 'unpaid'
--    2. Ve los datos bancarios y transfiere
--    3. Sube el screenshot   -> payment_status 'proof_submitted'
--    4. El admin lo revisa   -> 'verified' + status 'confirmed'   (o 'rejected')
--
--  Si a las 24 h no hay comprobante, el apartado vence y la fecha se libera
--  sola en el calendario: una reserva fantasma no puede bloquear un día para
--  siempre.
--
--  No borra ni modifica ningún dato existente.
-- ============================================================================

-- ----------------------------------------------------------------------------
--  Columnas nuevas en bookings
-- ----------------------------------------------------------------------------

alter table public.bookings
  -- Enlace privado del cliente a su reserva: /es/reserva/TE-XXXXXX?t=<token>.
  -- El código solo tiene 32^6 combinaciones y se dicta por teléfono, así que
  -- no sirve como secreto; el token sí.
  add column if not exists access_token uuid not null default gen_random_uuid(),

  add column if not exists payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'proof_submitted', 'verified', 'rejected')),

  -- Ruta dentro del bucket privado, no una URL: el archivo no es público y se
  -- sirve al panel con una URL firmada de vida corta.
  add column if not exists payment_proof_path text,
  add column if not exists payment_proof_uploaded_at timestamptz,

  -- Lo que el cliente dice haber transferido, y lo que el admin confirma.
  -- Es distinto de `quoted_price`, que es el precio del servicio.
  add column if not exists amount_paid numeric(10, 2) check (amount_paid >= 0),
  add column if not exists payment_reference text,
  -- Motivo del rechazo: "el monto no coincide", "la imagen no se lee"…
  add column if not exists payment_note text,

  -- Hasta cuándo se le guarda la fecha si no llega el comprobante.
  add column if not exists hold_expires_at timestamptz;

create index if not exists bookings_access_token_idx
  on public.bookings (access_token);

create index if not exists bookings_payment_status_idx
  on public.bookings (payment_status, service_date);

-- Las reservas que ya existían se quedan sin caducidad (hold_expires_at null =
-- no vence). Aquí no hay ninguna todavía, pero la regla queda explícita para
-- que una reserva antigua no desaparezca del calendario al desplegar.

-- ----------------------------------------------------------------------------
--  Bucket privado para los comprobantes
--
--  Un comprobante de transferencia lleva nombre, banco y número de cuenta del
--  cliente: no puede vivir en un bucket público como las fotos del catálogo.
--  No lleva ninguna policy para `anon`; las subidas entran por una Server
--  Action que valida código + token y escribe con la clave service_role.
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'payment-proofs',
  'payment-proofs',
  false,
  6291456, -- 6 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf']
)
on conflict (id) do update set
  public             = false,
  file_size_limit    = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Solo el panel (sesión iniciada) puede leerlos y borrarlos.
drop policy if exists payment_proofs_auth_read on storage.objects;
create policy payment_proofs_auth_read on storage.objects
  for select to authenticated using (bucket_id = 'payment-proofs');

drop policy if exists payment_proofs_auth_delete on storage.objects;
create policy payment_proofs_auth_delete on storage.objects
  for delete to authenticated using (bucket_id = 'payment-proofs');
