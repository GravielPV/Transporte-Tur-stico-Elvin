export type ServiceType = "transfer" | "tour" | "daily_rental";
export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";

/**
 * Estado del pago, independiente del estado de la reserva.
 *
 *   unpaid          el cliente reservó pero aún no ha transferido
 *   proof_submitted subió el comprobante; le toca al admin revisarlo
 *   verified        el admin dio el pago por bueno
 *   rejected        el comprobante no sirve (monto que no cuadra, ilegible…)
 *
 * Son dos ejes distintos a propósito: una reserva puede estar `confirmed` con
 * el pago `verified`, o `cancelled` con el pago `verified` (toca devolver).
 */
export type PaymentStatus = "unpaid" | "proof_submitted" | "verified" | "rejected";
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

  /* --- Pago ------------------------------------------------------------- */
  /** Secreto del enlace privado del cliente: /es/reserva/TE-XXXXXX?t=… */
  access_token: string;
  payment_status: PaymentStatus;
  /** Ruta dentro del bucket privado; se sirve con URL firmada. */
  payment_proof_path: string | null;
  payment_proof_uploaded_at: string | null;
  amount_paid: number | null;
  payment_reference: string | null;
  /** Motivo del rechazo, visible para el cliente. */
  payment_note: string | null;
  /** Hasta cuándo se guarda la fecha sin comprobante. null = no vence. */
  hold_expires_at: string | null;
}

/**
 * Una reserva pendiente sin pagar deja de ocupar el calendario cuando vence su
 * apartado. Si ya hay comprobante —aunque esté por revisar— la fecha se
 * mantiene: el cliente cumplió su parte.
 */
export function holdExpired(
  booking: Pick<Booking, "status" | "payment_status" | "hold_expires_at">,
  now: Date = new Date(),
): boolean {
  if (booking.status !== "pending") return false;
  if (booking.payment_status !== "unpaid") return false;
  if (!booking.hold_expires_at) return false;
  return Date.parse(booking.hold_expires_at) < now.getTime();
}

export interface BookingWithRelations extends Booking {
  vehicle: Pick<Vehicle, "id" | "name" | "capacity"> | null;
  tour: Pick<Tour, "id" | "title_es" | "title_en"> | null;
}

/** Estados que ocupan un vehículo en el calendario. */
export const BLOCKING_STATUSES: BookingStatus[] = ["pending", "confirmed"];
