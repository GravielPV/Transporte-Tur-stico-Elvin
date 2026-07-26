export type ServiceType = "transfer" | "tour" | "daily_rental";
export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type VehicleCategory = "sedan" | "suv" | "minivan" | "bus";

export interface Vehicle {
  id: string;
  slug: string;
  name: string;
  category: VehicleCategory;
  capacity: number;
  luggage: number;
  description_es: string | null;
  description_en: string | null;
  image_url: string | null;
  daily_rate: number | null;
  transfer_base_rate: number | null;
  active: boolean;
  sort_order: number;
  created_at: string;
}

export interface Tour {
  id: string;
  slug: string;
  title_es: string;
  title_en: string;
  summary_es: string | null;
  summary_en: string | null;
  description_es: string | null;
  description_en: string | null;
  includes_es: string[];
  includes_en: string[];
  location: string | null;
  duration_hours: number | null;
  price_per_person: number | null;
  min_people: number;
  image_url: string | null;
  active: boolean;
  sort_order: number;
  created_at: string;
}

/**
 * Tarifa de traslado punto a punto. Origen y destino son nombres propios
 * (aeropuertos, zonas hoteleras): se escriben igual en los dos idiomas, así
 * que no se guardan por idioma. Un precio NULL significa que esa categoría de
 * vehículo no se ofrece en esa ruta.
 */
export interface TransferRoute {
  id: string;
  slug: string;
  origin: string;
  destination: string;
  distance_km: number | null;
  duration_minutes: number | null;
  price_sedan: number | null;
  price_suv: number | null;
  price_minivan: number | null;
  price_bus: number | null;
  note_es: string | null;
  note_en: string | null;
  featured: boolean;
  active: boolean;
  sort_order: number;
  created_at: string;
}

export const VEHICLE_CATEGORIES: VehicleCategory[] = ["sedan", "suv", "minivan", "bus"];

/** Precio de una ruta para una categoría concreta. */
export function routePrice(
  route: TransferRoute,
  category: VehicleCategory,
): number | null {
  const value = route[`price_${category}` as const];
  return value === null || value === undefined ? null : Number(value);
}

/** Precio más bajo publicado de una ruta — el "desde RD$…" de las tarjetas. */
export function routeFromPrice(route: TransferRoute): number | null {
  const prices = VEHICLE_CATEGORIES.map((category) => routePrice(route, category)).filter(
    (price): price is number => price !== null,
  );
  return prices.length > 0 ? Math.min(...prices) : null;
}

export interface BlockedDate {
  id: string;
  date: string; // YYYY-MM-DD
  vehicle_id: string | null;
  reason: string | null;
  created_at: string;
}

export interface Booking {
  id: string;
  code: string;
  service: ServiceType;
  status: BookingStatus;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  service_date: string;
  end_date: string | null;
  service_time: string | null;
  passengers: number;
  vehicle_id: string | null;
  tour_id: string | null;
  pickup_location: string | null;
  dropoff_location: string | null;
  flight_number: string | null;
  notes: string | null;
  quoted_price: number | null;
  admin_notes: string | null;
  locale: string;
  created_at: string;
  updated_at: string;
}

export interface BookingWithRelations extends Booking {
  vehicle: Pick<Vehicle, "id" | "name" | "capacity"> | null;
  tour: Pick<Tour, "id" | "title_es" | "title_en"> | null;
}

/** Estados que ocupan un vehículo en el calendario. */
export const BLOCKING_STATUSES: BookingStatus[] = ["pending", "confirmed"];
