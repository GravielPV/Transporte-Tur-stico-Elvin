import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { BLOCKING_STATUSES, holdExpired, type ServiceType } from "@/lib/types";
import { addDays, dateRange, daysBetween, todayISO } from "@/lib/dates";
import { site } from "@/config/site";

/**
 * Un día está ocupado para un vehículo si:
 *   1. hay un bloqueo global (feriado / día libre del negocio), o
 *   2. hay un bloqueo específico de ese vehículo (mantenimiento), o
 *   3. una reserva pendiente o confirmada ya lo tiene asignado ese día.
 *
 * Las excursiones no consumen un vehículo concreto salvo que el cliente elija
 * uno: varias personas pueden ir en el mismo tour. Solo las bloquean los
 * feriados globales.
 */

export interface AvailabilityQuery {
  service: ServiceType;
  vehicleId?: string | null;
  from: string;
  to?: string;
  passengers?: number;
}

export interface AvailabilityResult {
  available: boolean;
  /** Días del rango consultado que no se pueden reservar. */
  unavailableDates: string[];
  reason?: "blocked" | "booked" | "lead_time" | "too_far" | "capacity" | "invalid_range";
}

interface Occupancy {
  /** Fechas con bloqueo global del negocio. */
  globalBlocks: Set<string>;
  /** vehicleId -> fechas ocupadas (bloqueo propio o reserva). */
  byVehicle: Map<string, Set<string>>;
  activeVehicles: { id: string; capacity: number }[];
}

async function loadOccupancy(from: string, to: string): Promise<Occupancy> {
  const supabase = createAdminClient();

  const [vehiclesRes, blocksRes, bookingsRes] = await Promise.all([
    supabase.from("vehicles").select("id, capacity").eq("active", true),
    supabase.from("blocked_dates").select("date, vehicle_id").gte("date", from).lte("date", to),
    supabase
      .from("bookings")
      // `status` y los campos del apartado se traen para poder descartar en
      // JavaScript las reservas cuyo plazo venció: expresar esa condición en
      // PostgREST exigiría un `or(...and(...))` anidado, ilegible y fácil de
      // romper. El volumen de filas de este negocio no lo justifica.
      .select("service_date, end_date, vehicle_id, status, payment_status, hold_expires_at")
      .in("status", BLOCKING_STATUSES)
      .not("vehicle_id", "is", null)
      // Solapamiento de rangos: inicio <= to  Y  fin (o inicio) >= from
      .lte("service_date", to)
      .or(`end_date.gte.${from},and(end_date.is.null,service_date.gte.${from})`),
  ]);

  if (vehiclesRes.error) throw vehiclesRes.error;
  if (blocksRes.error) throw blocksRes.error;
  if (bookingsRes.error) throw bookingsRes.error;

  const globalBlocks = new Set<string>();
  const byVehicle = new Map<string, Set<string>>();
  const mark = (vehicleId: string, date: string) => {
    const set = byVehicle.get(vehicleId) ?? new Set<string>();
    set.add(date);
    byVehicle.set(vehicleId, set);
  };

  for (const block of blocksRes.data ?? []) {
    if (block.vehicle_id) mark(block.vehicle_id, block.date);
    else globalBlocks.add(block.date);
  }

  const now = new Date();
  for (const booking of bookingsRes.data ?? []) {
    // Apartado vencido sin comprobante: la fecha vuelve a estar libre.
    if (holdExpired(booking, now)) continue;

    const last = booking.end_date ?? booking.service_date;
    for (const date of dateRange(booking.service_date, last)) {
      if (booking.vehicle_id) mark(booking.vehicle_id, date);
    }
  }

  return { globalBlocks, byVehicle, activeVehicles: vehiclesRes.data ?? [] };
}

/**
 * Comprueba si un servicio concreto se puede reservar. Se ejecuta también al
 * guardar la reserva, no solo en el calendario: el cliente puede haber dejado
 * el formulario abierto mientras otra persona reservaba el mismo vehículo.
 */
export async function checkAvailability(
  query: AvailabilityQuery,
): Promise<AvailabilityResult> {
  const { service, vehicleId, from, passengers = 1 } = query;
  const to = query.to ?? from;

  if (daysBetween(from, to) < 0) {
    return { available: false, unavailableDates: [], reason: "invalid_range" };
  }

  const today = todayISO();
  if (daysBetween(today, from) < site.minLeadDays) {
    return { available: false, unavailableDates: [], reason: "lead_time" };
  }
  if (daysBetween(today, to) > site.maxAdvanceDays) {
    return { available: false, unavailableDates: [], reason: "too_far" };
  }

  const occupancy = await loadOccupancy(from, to);
  const days = dateRange(from, to);

  // 1. Feriados / días libres del negocio: afectan a todos los servicios.
  const blockedByBusiness = days.filter((day) => occupancy.globalBlocks.has(day));
  if (blockedByBusiness.length > 0) {
    return { available: false, unavailableDates: blockedByBusiness, reason: "blocked" };
  }

  // 2. Excursión sin vehículo asignado: no hay más restricciones.
  if (service === "tour" && !vehicleId) {
    return { available: true, unavailableDates: [] };
  }

  // 3. Vehículo concreto solicitado.
  if (vehicleId) {
    const vehicle = occupancy.activeVehicles.find((v) => v.id === vehicleId);
    if (!vehicle) return { available: false, unavailableDates: days, reason: "blocked" };
    if (passengers > vehicle.capacity) {
      return { available: false, unavailableDates: [], reason: "capacity" };
    }

    const busy = occupancy.byVehicle.get(vehicleId) ?? new Set<string>();
    const taken = days.filter((day) => busy.has(day));
    return taken.length > 0
      ? { available: false, unavailableDates: taken, reason: "booked" }
      : { available: true, unavailableDates: [] };
  }

  // 4. "El que recomienden": basta con que un vehículo con capacidad suficiente
  //    esté libre TODOS los días del rango.
  const candidates = occupancy.activeVehicles.filter((v) => v.capacity >= passengers);
  if (candidates.length === 0) {
    return { available: false, unavailableDates: [], reason: "capacity" };
  }

  const anyFree = candidates.some((vehicle) => {
    const busy = occupancy.byVehicle.get(vehicle.id) ?? new Set<string>();
    return days.every((day) => !busy.has(day));
  });

  return anyFree
    ? { available: true, unavailableDates: [] }
    : { available: false, unavailableDates: days, reason: "booked" };
}

/**
 * Días NO reservables dentro de una ventana, para pintar el calendario.
 * Devuelve fechas ISO ordenadas.
 */
export async function getUnavailableDates(options: {
  service: ServiceType;
  vehicleId?: string | null;
  passengers?: number;
  from?: string;
  days?: number;
}): Promise<string[]> {
  const { service, vehicleId, passengers = 1 } = options;
  const from = options.from ?? todayISO();
  const to = addDays(from, options.days ?? 180);

  const occupancy = await loadOccupancy(from, to);
  const candidates = occupancy.activeVehicles.filter((v) => v.capacity >= passengers);

  return dateRange(from, to).filter((day) => {
    if (occupancy.globalBlocks.has(day)) return true;
    if (service === "tour" && !vehicleId) return false;

    if (vehicleId) {
      return occupancy.byVehicle.get(vehicleId)?.has(day) ?? false;
    }
    if (candidates.length === 0) return true;
    return !candidates.some((v) => !(occupancy.byVehicle.get(v.id)?.has(day) ?? false));
  });
}
