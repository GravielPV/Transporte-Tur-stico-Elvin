-- ============================================================================
--  Datos de EJEMPLO, solo para un proyecto RECIÉN CREADO y vacío.
--
--  🚫 NO EJECUTAR sobre el proyecto que ya está en producción
--     ("Heidy -  Transporte", gswkopgmvdsefjbtdhlw).
--
--     Ese proyecto ya tiene el catálogo real del cliente —Toyota Fortuner,
--     Hyundai H1, Toyota Coaster, y las excursiones de Saona, Ciudad Colonial
--     y Los Haitises, con sus precios de verdad—. Los `slug` de este archivo
--     son distintos, así que no actualizaría los suyos: AÑADIRÍA cuatro
--     vehículos y cuatro excursiones inventados junto a los reales.
--
--     Para cargar las rutas de traslado en producción, usar `seed-routes.sql`,
--     que no toca vehículos ni excursiones y deja los precios en blanco.
--
--  ⚠️  Los precios de este archivo son de relleno. Sirven para ver el sitio
--      con contenido mientras se monta, nunca para publicar.
--
--  Se puede ejecutar varias veces: cada bloque hace UPSERT por `slug`.
-- ============================================================================

-- ---------------------------------------------------------------- vehículos --
insert into public.vehicles
  (slug, name, category, capacity, luggage, description_es, description_en,
   daily_rate, transfer_base_rate, sort_order)
values
  ('sedan-ejecutivo', 'Sedán Ejecutivo', 'sedan', 3, 2,
   'Cómodo y económico para parejas o viajeros solos. Aire acondicionado y agua de cortesía.',
   'Comfortable and affordable for couples or solo travellers. A/C and complimentary water.',
   6500, 2500, 1),
  ('suv-familiar', 'SUV Familiar', 'suv', 6, 4,
   'Espacio de sobra para familias con equipaje. Ideal para excursiones de día completo.',
   'Plenty of room for families with luggage. Great for full-day excursions.',
   9500, 3500, 2),
  ('minivan-grupo', 'Minivan de Grupo', 'minivan', 12, 10,
   'Para grupos medianos y traslados de aeropuerto con mucho equipaje.',
   'For mid-sized groups and airport transfers with plenty of luggage.',
   14000, 5000, 3),
  ('autobus-turistico', 'Autobús Turístico', 'bus', 30, 30,
   'Excursiones de grupo, bodas y transporte corporativo con chofer.',
   'Group excursions, weddings and corporate transport with a driver.',
   26000, 11000, 4)
on conflict (slug) do update set
  name               = excluded.name,
  category           = excluded.category,
  capacity           = excluded.capacity,
  luggage            = excluded.luggage,
  description_es     = excluded.description_es,
  description_en     = excluded.description_en,
  daily_rate         = excluded.daily_rate,
  transfer_base_rate = excluded.transfer_base_rate,
  sort_order         = excluded.sort_order;

-- ------------------------------------------------------------- excursiones --
insert into public.tours
  (slug, title_es, title_en, summary_es, summary_en, description_es, description_en,
   includes_es, includes_en, location, duration_hours, price_per_person, min_people, sort_order)
values
  ('isla-saona', 'Isla Saona', 'Saona Island',
   'Playa de arena blanca, piscina natural y almuerzo dominicano frente al mar.',
   'White-sand beach, natural pool and a Dominican lunch by the sea.',
   'Salida temprano hacia Bayahíbe, travesía en catamarán con parada en la piscina natural y tarde libre en la playa de Saona. Regreso en lancha rápida.',
   'Early departure to Bayahibe, catamaran crossing with a stop at the natural pool and a free afternoon on Saona beach. Return by speedboat.',
   array['Transporte ida y vuelta', 'Catamarán y lancha rápida', 'Almuerzo buffet', 'Bebidas nacionales', 'Guía bilingüe'],
   array['Round-trip transport', 'Catamaran and speedboat', 'Buffet lunch', 'Local drinks', 'Bilingual guide'],
   'Bayahíbe, La Altagracia', 9, 3900, 2, 1),
  ('los-haitises', 'Parque Nacional Los Haitises', 'Los Haitises National Park',
   'Manglares, cuevas con arte taíno y mogotes en medio de la bahía de Samaná.',
   'Mangroves, caves with Taíno art and mogotes in the middle of Samaná bay.',
   'Recorrido en bote por los mogotes, visita a las cuevas de La Arena y San Gabriel, y caminata por el bosque húmedo.',
   'Boat tour among the mogotes, a visit to La Arena and San Gabriel caves, and a walk through the rainforest.',
   array['Transporte ida y vuelta', 'Paseo en bote', 'Entrada al parque', 'Guía bilingüe', 'Refrigerio'],
   array['Round-trip transport', 'Boat ride', 'Park entrance', 'Bilingual guide', 'Snack'],
   'Sabana de la Mar, Hato Mayor', 8, 4500, 2, 2),
  ('ciudad-colonial', 'Ciudad Colonial de Santo Domingo', 'Santo Domingo Colonial City',
   'La primera ciudad de América: Alcázar de Colón, Calle Las Damas y Catedral Primada.',
   'The first city of the Americas: Alcázar de Colón, Calle Las Damas and the Primada Cathedral.',
   'Recorrido a pie por el casco histórico declarado Patrimonio de la Humanidad, con tiempo libre para almorzar y comprar artesanía.',
   'Walking tour of the UNESCO World Heritage old town, with free time for lunch and craft shopping.',
   array['Transporte ida y vuelta', 'Guía bilingüe', 'Entradas a los museos', 'Tiempo libre para almorzar'],
   array['Round-trip transport', 'Bilingual guide', 'Museum tickets', 'Free time for lunch'],
   'Santo Domingo, Distrito Nacional', 10, 3200, 2, 3),
  ('montana-redonda-miches', 'Montaña Redonda y Miches', 'Montaña Redonda & Miches',
   'La vista más fotografiada del país y las playas vírgenes de Miches.',
   'The most photographed view in the country and the untouched beaches of Miches.',
   'Subida a la Montaña Redonda con sus columpios sobre la laguna Redonda, y tarde en Playa Esmeralda.',
   'Ride up Montaña Redonda with its swings above Redonda lagoon, then an afternoon at Playa Esmeralda.',
   array['Transporte ida y vuelta', 'Subida a la montaña', 'Guía bilingüe', 'Agua y refrigerio'],
   array['Round-trip transport', 'Ride up the mountain', 'Bilingual guide', 'Water and snack'],
   'Miches, El Seibo', 7, 2900, 2, 4)
on conflict (slug) do update set
  title_es         = excluded.title_es,
  title_en         = excluded.title_en,
  summary_es       = excluded.summary_es,
  summary_en       = excluded.summary_en,
  description_es   = excluded.description_es,
  description_en   = excluded.description_en,
  includes_es      = excluded.includes_es,
  includes_en      = excluded.includes_en,
  location         = excluded.location,
  duration_hours   = excluded.duration_hours,
  price_per_person = excluded.price_per_person,
  min_people       = excluded.min_people,
  sort_order       = excluded.sort_order;

-- --------------------------------------------------------- rutas de traslado --
insert into public.transfer_routes
  (slug, origin, destination, distance_km, duration_minutes,
   price_sedan, price_suv, price_minivan, price_bus, note_es, note_en, featured, sort_order)
values
  ('puj-bavaro', 'Aeropuerto de Punta Cana (PUJ)', 'Bávaro / Punta Cana', 20, 30,
   2500, 3200, 4500, 9500,
   'Incluye 60 minutos de espera sin costo tras el aterrizaje.',
   'Includes 60 minutes of free waiting time after landing.', true, 1),
  ('puj-uvero-alto', 'Aeropuerto de Punta Cana (PUJ)', 'Uvero Alto', 45, 55,
   3400, 4200, 5600, 11000, null, null, true, 2),
  ('puj-la-romana', 'Aeropuerto de Punta Cana (PUJ)', 'La Romana / Casa de Campo', 75, 75,
   4800, 5800, 7600, 14500, null, null, true, 3),
  ('puj-santo-domingo', 'Aeropuerto de Punta Cana (PUJ)', 'Santo Domingo', 195, 165,
   9500, 11500, 14500, 26000,
   'Precio por trayecto. Peajes incluidos.',
   'Price per leg. Tolls included.', true, 4),
  ('sdq-santo-domingo', 'Aeropuerto Las Américas (SDQ)', 'Santo Domingo (ciudad)', 30, 40,
   2800, 3500, 4800, 9800, null, null, true, 5),
  ('sdq-bavaro', 'Aeropuerto Las Américas (SDQ)', 'Bávaro / Punta Cana', 175, 150,
   8900, 10500, 13500, 24000, null, null, false, 6),
  ('sdq-boca-chica', 'Aeropuerto Las Américas (SDQ)', 'Boca Chica', 12, 20,
   1800, 2400, 3400, 7500, null, null, false, 7),
  ('bavaro-la-romana', 'Bávaro / Punta Cana', 'La Romana / Bayahíbe', 70, 70,
   4500, 5500, 7200, 13500, null, null, false, 8),
  ('santo-domingo-samana', 'Santo Domingo', 'Samaná / Las Terrenas', 165, 140,
   8500, 10000, 13000, 23000, null, null, false, 9),
  ('santo-domingo-puerto-plata', 'Santo Domingo', 'Puerto Plata', 215, 180,
   10500, 12500, 16000, 28000, null, null, false, 10)
on conflict (slug) do update set
  origin           = excluded.origin,
  destination      = excluded.destination,
  distance_km      = excluded.distance_km,
  duration_minutes = excluded.duration_minutes,
  price_sedan      = excluded.price_sedan,
  price_suv        = excluded.price_suv,
  price_minivan    = excluded.price_minivan,
  price_bus        = excluded.price_bus,
  note_es          = excluded.note_es,
  note_en          = excluded.note_en,
  featured         = excluded.featured,
  sort_order       = excluded.sort_order;
