import "server-only";
import { createClient } from "@/lib/supabase/server";
import { addDays, addMonths, monthEnd, monthStart, todayISO } from "@/lib/dates";
import { holdExpired } from "@/lib/types";
import type { BookingStatus, BookingWithRelations, PaymentStatus } from "@/lib/types";

/**
 * Números de la portada del panel.
 *
 * El volumen de un negocio de este tamaño es de cientos de filas al año, así
 * que sale más barato traerse las columnas justas y agregar en JavaScript que
 * pedirle a Postgres una decena de consultas de conteo.
 */

export interface DailyCount {
  date: string;
  count: number;
}

export interface DashboardStats {
  /** Reservas por estado, histórico completo. */
  counts: Record<BookingStatus, number>;
  total: number;
  /** Solicitudes nuevas en los últimos 7 días, y en los 7 anteriores. */
  requestsWeek: number;
  requestsPrevWeek: number;
  /** Servicios confirmados o pendientes con fecha en los próximos 7 días. */
  upcomingWeek: number;
  /** Ingreso del mes en curso: reservas confirmadas o completadas. */
  revenueMonth: number;
  revenuePrevMonth: number;
  /** Valor de lo que está pendiente de confirmar. */
  pipeline: number;
  /** Porcentaje de solicitudes que acaban confirmadas o completadas. */
  conversion: number;
  /** Solicitudes recibidas por día, últimos 30 días. */
  perDay: DailyCount[];
  todayServices: BookingWithRelations[];
  tomorrowServices: BookingWithRelations[];
  /** Reservas pendientes cuya fecha de servicio ya pasó: hay que cerrarlas. */
  overdue: BookingWithRelations[];
  /** Comprobantes esperando revisión: la bandeja de trabajo del día. */
  proofsWaiting: number;
  /** Importe que representan esos comprobantes. */
  proofsValue: number;
  /** Apartados vencidos sin comprobante: fechas que se liberaron solas. */
  holdsExpired: number;
  latest: BookingWithRelations[];
  /** Días ocupados por vehículo en los próximos 30 días. */
  vehicleLoad: { name: string; days: number }[];
  /** Excursiones más solicitadas (últimos 90 días). */
  topTours: { title: string; count: number }[];
}

const EMPTY_COUNTS: Record<BookingStatus, number> = {
  pending: 0,
  confirmed: 0,
  cancelled: 0,
  completed: 0,
};

const RELATIONS = "*, vehicle:vehicles(id, name, capacity), tour:tours(id, title_es, title_en)";

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient();
  const today = todayISO();
  const tomorrow = addDays(today, 1);

  const thisMonth = monthStart(today);
  const prevMonth = addMonths(thisMonth, -1);
  const chartFrom = addDays(today, -29);

  const [ledgerRes, agendaRes, latestRes] = await Promise.all([
    // Libro mayor ligero: estado, importe y fechas de todas las reservas.
    // Con esto salen los conteos, la conversión, los ingresos y el gráfico.
    supabase
      .from("bookings")
      .select(
        "status, quoted_price, service_date, end_date, created_at, vehicle_id, tour_id, payment_status, hold_expires_at",
      )
      .limit(5000),
    // Agenda: lo que pasa entre ayer y dentro de 30 días, con vehículo y tour.
    supabase
      .from("bookings")
      .select(RELATIONS)
      .gte("service_date", addDays(today, -30))
      .lte("service_date", addDays(today, 30))
      .in("status", ["pending", "confirmed"])
      .order("service_date", { ascending: true })
      .order("service_time", { ascending: true, nullsFirst: false }),
    supabase
      .from("bookings")
      .select(RELATIONS)
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  if (ledgerRes.error) console.error("[admin-stats] ledger", ledgerRes.error);
  if (agendaRes.error) console.error("[admin-stats] agenda", agendaRes.error);

  type LedgerRow = {
    status: BookingStatus;
    quoted_price: number | null;
    service_date: string;
    end_date: string | null;
    created_at: string;
    vehicle_id: string | null;
    tour_id: string | null;
    payment_status: PaymentStatus;
    hold_expires_at: string | null;
  };

  const ledger = (ledgerRes.data ?? []) as LedgerRow[];
  const agenda = (agendaRes.data ?? []) as unknown as BookingWithRelations[];
  const latest = (latestRes.data ?? []) as unknown as BookingWithRelations[];

  const counts = { ...EMPTY_COUNTS };
  let revenueMonth = 0;
  let revenuePrevMonth = 0;
  let pipeline = 0;
  let requestsWeek = 0;
  let requestsPrevWeek = 0;
  let upcomingWeek = 0;

  let proofsWaiting = 0;
  let proofsValue = 0;
  let holdsExpired = 0;
  const now = new Date();

  const weekAgo = addDays(today, -7);
  const twoWeeksAgo = addDays(today, -14);
  const weekAhead = addDays(today, 7);
  const prevMonthEnd = monthEnd(prevMonth);
  const perDayMap = new Map<string, number>();

  for (const row of ledger) {
    counts[row.status] = (counts[row.status] ?? 0) + 1;

    const price = row.quoted_price === null ? 0 : Number(row.quoted_price);
    const earned = row.status === "confirmed" || row.status === "completed";

    if (earned && row.service_date >= thisMonth) revenueMonth += price;
    if (earned && row.service_date >= prevMonth && row.service_date <= prevMonthEnd) {
      revenuePrevMonth += price;
    }
    if (row.status === "pending") pipeline += price;

    if (row.payment_status === "proof_submitted") {
      proofsWaiting += 1;
      proofsValue += price;
    }
    if (holdExpired(row, now)) holdsExpired += 1;

    // `created_at` es un timestamp UTC; para agrupar por día basta la parte
    // de fecha — el desfase con la hora dominicana no mueve las barras.
    const createdDay = row.created_at.slice(0, 10);
    if (createdDay >= weekAgo) requestsWeek += 1;
    else if (createdDay >= twoWeeksAgo) requestsPrevWeek += 1;
    if (createdDay >= chartFrom) {
      perDayMap.set(createdDay, (perDayMap.get(createdDay) ?? 0) + 1);
    }

    if (
      (row.status === "pending" || row.status === "confirmed") &&
      row.service_date >= today &&
      row.service_date <= weekAhead
    ) {
      upcomingWeek += 1;
    }
  }

  const decided = counts.confirmed + counts.completed + counts.cancelled;
  const conversion =
    decided === 0 ? 0 : Math.round(((counts.confirmed + counts.completed) / decided) * 100);

  const perDay: DailyCount[] = Array.from({ length: 30 }, (_, index) => {
    const date = addDays(chartFrom, index);
    return { date, count: perDayMap.get(date) ?? 0 };
  });

  // Carga por vehículo: cuántos días de los próximos 30 tiene ocupado cada uno.
  const loadMap = new Map<string, number>();
  for (const booking of agenda) {
    if (!booking.vehicle) continue;
    if (booking.service_date < today) continue;
    const last = booking.end_date ?? booking.service_date;
    const days =
      Math.round(
        (Date.parse(`${last}T00:00:00Z`) - Date.parse(`${booking.service_date}T00:00:00Z`)) /
          86_400_000,
      ) + 1;
    loadMap.set(booking.vehicle.name, (loadMap.get(booking.vehicle.name) ?? 0) + Math.max(days, 1));
  }

  const tourMap = new Map<string, number>();
  for (const booking of agenda) {
    if (!booking.tour) continue;
    tourMap.set(booking.tour.title_es, (tourMap.get(booking.tour.title_es) ?? 0) + 1);
  }

  return {
    counts,
    total: ledger.length,
    requestsWeek,
    requestsPrevWeek,
    upcomingWeek,
    revenueMonth,
    revenuePrevMonth,
    pipeline,
    conversion,
    perDay,
    todayServices: agenda.filter((booking) => booking.service_date === today),
    tomorrowServices: agenda.filter((booking) => booking.service_date === tomorrow),
    overdue: agenda.filter(
      (booking) => booking.status === "pending" && booking.service_date < today,
    ),
    proofsWaiting,
    proofsValue,
    holdsExpired,
    latest,
    vehicleLoad: [...loadMap.entries()]
      .map(([name, days]) => ({ name, days }))
      .sort((a, b) => b.days - a.days)
      .slice(0, 6),
    topTours: [...tourMap.entries()]
      .map(([title, count]) => ({ title, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
  };
}
