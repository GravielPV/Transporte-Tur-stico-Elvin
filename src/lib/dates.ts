/**
 * Utilidades de fecha en formato ISO `YYYY-MM-DD`, sin zonas horarias.
 * Todo el calendario del sitio trabaja con días civiles dominicanos, no con
 * instantes UTC — usar `new Date()` directamente provocaría desfases de un día.
 */

const DR_TIMEZONE = "America/Santo_Domingo";

/** Fecha de hoy en República Dominicana, como YYYY-MM-DD. */
export function todayISO(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: DR_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function isISODate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

export function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

/** Todos los días del rango, extremos incluidos. */
export function dateRange(from: string, to: string): string[] {
  const total = daysBetween(from, to);
  if (total < 0) return [];
  return Array.from({ length: total + 1 }, (_, i) => addDays(from, i));
}

/** Primer día del mes al que pertenece la fecha. */
export function monthStart(iso: string): string {
  return `${iso.slice(0, 7)}-01`;
}

/** Último día del mes al que pertenece la fecha. */
export function monthEnd(iso: string): string {
  const [year, month] = iso.split("-").map(Number);
  // Día 0 del mes siguiente = último día de este mes, con los bisiestos ya resueltos.
  const date = new Date(Date.UTC(year, month, 0));
  return date.toISOString().slice(0, 10);
}

/** Suma meses conservando el día 1 (se usa para navegar el calendario). */
export function addMonths(iso: string, months: number): string {
  const [year, month] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 + months, 1));
  return date.toISOString().slice(0, 10);
}

/** Día de la semana, 0 = domingo. */
export function weekday(iso: string): number {
  return new Date(`${iso}T00:00:00Z`).getUTCDay();
}

/**
 * Rejilla de 6×7 días que cubre el mes completo, empezando en lunes.
 * Incluye los días de relleno del mes anterior y el siguiente para que la
 * cuadrícula no quede con huecos.
 */
export function monthGrid(iso: string): string[] {
  const first = monthStart(iso);
  // getUTCDay(): 0 = domingo. Con la semana empezando en lunes, el domingo
  // pasa a ser el séptimo día.
  const offset = (weekday(first) + 6) % 7;
  const start = addDays(first, -offset);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export function formatMonth(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale === "es" ? "es-DO" : "en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

/** "2026-07-26" -> "26" (número de día, para la rejilla del calendario). */
export function dayNumber(iso: string): number {
  return Number(iso.slice(8, 10));
}

export function formatDate(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale === "es" ? "es-DO" : "en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

export function formatDateShort(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale === "es" ? "es-DO" : "en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

/** "14:30:00" -> "2:30 p. m." */
export function formatTime(time: string | null, locale: string): string {
  if (!time) return "—";
  const [h, m] = time.split(":");
  const date = new Date(Date.UTC(2000, 0, 1, Number(h), Number(m)));
  return new Intl.DateTimeFormat(locale === "es" ? "es-DO" : "en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(date);
}
