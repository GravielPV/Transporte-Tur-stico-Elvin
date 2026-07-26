-- ============================================================================
--  Rutas de traslado SIN precio.
--
--  Origen, destino, distancia y duración son datos geográficos reales, así que
--  se pueden cargar sin inventar nada. Los precios se dejan en NULL a
--  propósito: son datos del negocio y solo los sabe el cliente.
--
--  Mientras un precio esté vacío, el sitio muestra «Consultar» en lugar de una
--  cifra, y el cotizador invita a escribir por WhatsApp. Se rellenan desde
--  Panel → Tarifas.
--
--  (Si prefieres ver el sitio con precios de ejemplo para hacerte una idea,
--  usa `seed.sql` en su lugar — pero esos números son de relleno.)
--
--  Se puede ejecutar varias veces: hace UPSERT por `slug` y NO pisa los
--  precios que ya se hayan introducido a mano.
-- ============================================================================

insert into public.transfer_routes
  (slug, origin, destination, distance_km, duration_minutes, note_es, note_en,
   featured, sort_order)
values
  ('puj-bavaro', 'Aeropuerto de Punta Cana (PUJ)', 'Bávaro / Punta Cana', 20, 30,
   'Incluye 60 minutos de espera sin costo tras el aterrizaje.',
   'Includes 60 minutes of free waiting time after landing.', true, 1),
  ('puj-uvero-alto', 'Aeropuerto de Punta Cana (PUJ)', 'Uvero Alto', 45, 55,
   null, null, true, 2),
  ('puj-la-romana', 'Aeropuerto de Punta Cana (PUJ)', 'La Romana / Casa de Campo', 75, 75,
   null, null, true, 3),
  ('puj-santo-domingo', 'Aeropuerto de Punta Cana (PUJ)', 'Santo Domingo', 195, 165,
   'Precio por trayecto. Peajes incluidos.',
   'Price per leg. Tolls included.', true, 4),
  ('sdq-santo-domingo', 'Aeropuerto Las Américas (SDQ)', 'Santo Domingo (ciudad)', 30, 40,
   null, null, true, 5),
  ('sdq-bavaro', 'Aeropuerto Las Américas (SDQ)', 'Bávaro / Punta Cana', 175, 150,
   null, null, true, 6),
  ('sdq-boca-chica', 'Aeropuerto Las Américas (SDQ)', 'Boca Chica', 12, 20,
   null, null, false, 7),
  ('bavaro-la-romana', 'Bávaro / Punta Cana', 'La Romana / Bayahíbe', 70, 70,
   null, null, false, 8),
  ('santo-domingo-samana', 'Santo Domingo', 'Samaná / Las Terrenas', 165, 140,
   null, null, false, 9),
  ('santo-domingo-puerto-plata', 'Santo Domingo', 'Puerto Plata', 215, 180,
   null, null, false, 10)
on conflict (slug) do update set
  origin           = excluded.origin,
  destination      = excluded.destination,
  distance_km      = excluded.distance_km,
  duration_minutes = excluded.duration_minutes,
  sort_order       = excluded.sort_order;
  -- Los precios y las notas NO se tocan: si el cliente ya los rellenó desde el
  -- panel, volver a ejecutar este archivo no debe borrárselos.
