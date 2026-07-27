import type { ServiceType } from "@/lib/types";

/**
 * Lo que `applyBookingFilters` necesita de una consulta de PostgREST. Describir
 * solo los métodos que se encadenan evita arrastrar los tres parámetros
 * genéricos de `PostgrestFilterBuilder` por todo el archivo, y sirve igual para
 * una consulta de filas que para una de conteo.
 */
interface Chainable {
  eq(column: string, value: unknown): Chainable;
  lt(column: string, value: unknown): Chainable;
  gte(column: string, value: unknown): Chainable;
  lte(column: string, value: unknown): Chainable;
  in(column: string, values: readonly unknown[]): Chainable;
  or(filters: string): Chainable;
}

/**
 * Filtros de la lista de reservas.
 *
 * Viven aquí y no en la página porque la exportación a CSV tiene que aplicar
 * exactamente los mismos: si se duplicaran, el archivo descargado acabaría
 * conteniendo filas distintas a las que el cliente ve en pantalla.
 */

export const BOOKING_FILTERS = [
  // «Comprobantes» va primero: es la bandeja de trabajo diaria del negocio.
  { key: "proofs", label: "Comprobantes" },
  { key: "pending", label: "Sin pagar" },
  { key: "upcoming", label: "Próximas" },
  { key: "confirmed", label: "Confirmadas" },
  { key: "overdue", label: "Sin cerrar" },
  { key: "completed", label: "Completadas" },
  { key: "all", label: "Todas" },
] as const;

export type BookingFilterKey = (typeof BOOKING_FILTERS)[number]["key"];

export const SERVICES: ServiceType[] = ["transfer", "tour", "daily_rental"];

export interface BookingFilters {
  filter: BookingFilterKey;
  q: string;
  service: string;
  from: string;
  to: string;
}

export function parseFilters(params: {
  filter?: string;
  q?: string;
  service?: string;
  from?: string;
  to?: string;
}): BookingFilters {
  const filter = BOOKING_FILTERS.some((item) => item.key === params.filter)
    ? (params.filter as BookingFilterKey)
    : "proofs";

  return {
    filter,
    q: (params.q ?? "").trim(),
    service: SERVICES.includes(params.service as ServiceType) ? params.service! : "",
    from: params.from ?? "",
    to: params.to ?? "",
  };
}

/** Serializa los filtros a query string (para los enlaces y el CSV). */
export function filtersToQuery(filters: BookingFilters, overrides: Partial<BookingFilters> = {}) {
  const merged = { ...filters, ...overrides };
  const params = new URLSearchParams();
  if (merged.filter) params.set("filter", merged.filter);
  if (merged.q) params.set("q", merged.q);
  if (merged.service) params.set("service", merged.service);
  if (merged.from) params.set("from", merged.from);
  if (merged.to) params.set("to", merged.to);
  return params.toString();
}

/**
 * Aplica los filtros a una consulta ya iniciada.
 * `today` se pasa como argumento en vez de calcularse aquí para que la lista y
 * el CSV usen el mismo día aunque se generen con segundos de diferencia.
 */
export function applyBookingFilters<T>(query: T, filters: BookingFilters, today: string): T {
  // `T` no lleva la restricción `extends Chainable` a propósito: los tipos de
  // PostgREST son recursivos y comprobarlos aquí desborda al compilador
  // ("type instantiation is excessively deep"). La conversión queda encerrada
  // en esta función, y el tipo de la consulta se devuelve intacto.
  let q = query as Chainable;

  switch (filters.filter) {
    case "proofs":
      // Comprobantes esperando revisión, sin importar el estado de la reserva.
      q = q.eq("payment_status", "proof_submitted");
      break;
    case "pending":
      q = q.eq("status", "pending");
      break;
    case "confirmed":
      q = q.eq("status", "confirmed");
      break;
    case "completed":
      q = q.eq("status", "completed");
      break;
    case "upcoming":
      q = q.gte("service_date", today).in("status", ["pending", "confirmed"]);
      break;
    case "overdue":
      // Pendientes cuya fecha ya pasó: siguen ocupando el calendario.
      q = q.lt("service_date", today).eq("status", "pending");
      break;
    case "all":
      break;
  }

  if (filters.service) q = q.eq("service", filters.service);
  if (filters.from) q = q.gte("service_date", filters.from);
  if (filters.to) q = q.lte("service_date", filters.to);

  if (filters.q) {
    // `or` con ilike: nombre, código o teléfono. Las comas y los paréntesis
    // rompen la sintaxis de PostgREST, así que se quitan de la búsqueda.
    const safe = filters.q.replace(/[,()]/g, " ").trim();
    if (safe) {
      q = q.or(
        `customer_name.ilike.%${safe}%,code.ilike.%${safe}%,customer_phone.ilike.%${safe}%,customer_email.ilike.%${safe}%`,
      );
    }
  }

  return q as T;
}
