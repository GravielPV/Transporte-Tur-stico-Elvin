import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { blockDates, unblockDate } from "@/app/actions/admin";
import {
  addMonths,
  dateRange,
  dayNumber,
  formatDateShort,
  formatMonth,
  monthEnd,
  monthGrid,
  monthStart,
  todayISO,
} from "@/lib/dates";
import { FlashBanner, SERVICE_LABEL } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/submit-button";
import type { BlockedDate, BookingWithRelations, Vehicle } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Calendario" };

interface BlockRow extends BlockedDate {
  vehicle: Pick<Vehicle, "name"> | null;
}

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export default async function AdminCalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; flash?: string }>;
}) {
  const { month, flash } = await searchParams;
  const today = todayISO();

  // `month` llega como YYYY-MM-DD; si viene vacío o corrupto se cae al mes actual.
  const current = month && /^\d{4}-\d{2}-\d{2}$/.test(month) ? monthStart(month) : monthStart(today);
  const grid = monthGrid(current);
  const gridFrom = grid[0];
  const gridTo = grid[grid.length - 1];

  const supabase = await createClient();

  const [blocksRes, bookingsRes, vehiclesRes, upcomingRes] = await Promise.all([
    supabase
      .from("blocked_dates")
      .select("*, vehicle:vehicles(name)")
      .gte("date", gridFrom)
      .lte("date", gridTo),
    supabase
      .from("bookings")
      .select("*, vehicle:vehicles(id, name, capacity), tour:tours(id, title_es, title_en)")
      .in("status", ["pending", "confirmed"])
      .lte("service_date", gridTo)
      .or(`end_date.gte.${gridFrom},and(end_date.is.null,service_date.gte.${gridFrom})`),
    supabase.from("vehicles").select("*").eq("active", true).order("sort_order"),
    supabase
      .from("blocked_dates")
      .select("*, vehicle:vehicles(name)")
      .gte("date", today)
      .order("date", { ascending: true })
      .limit(50),
  ]);

  const blocks = (blocksRes.data ?? []) as unknown as BlockRow[];
  const bookings = (bookingsRes.data ?? []) as unknown as BookingWithRelations[];
  const fleet = (vehiclesRes.data ?? []) as Vehicle[];
  const upcoming = (upcomingRes.data ?? []) as unknown as BlockRow[];

  // Índice día -> qué pasa ese día. Se construye una vez y la rejilla solo lee.
  const byDay = new Map<string, { bookings: BookingWithRelations[]; blocks: BlockRow[] }>();
  const bucket = (date: string) => {
    const existing = byDay.get(date) ?? { bookings: [], blocks: [] };
    byDay.set(date, existing);
    return existing;
  };

  for (const block of blocks) bucket(block.date).blocks.push(block);
  for (const booking of bookings) {
    // Una renta por día ocupa todo su rango, no solo el día de inicio.
    for (const date of dateRange(booking.service_date, booking.end_date ?? booking.service_date)) {
      if (date >= gridFrom && date <= gridTo) bucket(date).bookings.push(booking);
    }
  }

  const monthFirst = current;
  const monthLast = monthEnd(current);
  const monthBookings = bookings.filter(
    (booking) => booking.service_date >= monthFirst && booking.service_date <= monthLast,
  );

  return (
    <div className="container-page py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-sea-950">Calendario</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Qué hay reservado cada día y qué fechas están bloqueadas. Los días bloqueados
            desaparecen del calendario de reservas del sitio.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/admin/calendar?month=${addMonths(current, -1)}`}
            aria-label="Mes anterior"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            ←
          </Link>
          <span className="min-w-44 text-center text-sm font-semibold capitalize text-sea-900">
            {formatMonth(current, "es")}
          </span>
          <Link
            href={`/admin/calendar?month=${addMonths(current, 1)}`}
            aria-label="Mes siguiente"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            →
          </Link>
          {monthStart(today) !== current && (
            <Link href="/admin/calendar" className="btn-secondary px-4 py-2">
              Hoy
            </Link>
          )}
        </div>
      </div>

      <FlashBanner flash={flash} />

      <p className="mt-6 text-sm text-slate-500">
        {monthBookings.length}{" "}
        {monthBookings.length === 1 ? "servicio este mes" : "servicios este mes"}
      </p>

      {/* ------------------------------ Rejilla ------------------------------ */}
      <div className="mt-3 overflow-hidden rounded-card border border-slate-200 bg-white">
        <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
          {WEEKDAYS.map((day) => (
            <span key={day} className="py-2">
              {day}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {grid.map((date) => {
            const inMonth = date >= monthFirst && date <= monthLast;
            const day = byDay.get(date);
            const isToday = date === today;
            const globalBlock = day?.blocks.find((block) => block.vehicle_id === null);
            const vehicleBlocks = day?.blocks.filter((block) => block.vehicle_id !== null) ?? [];

            return (
              <div
                key={date}
                className={[
                  "min-h-28 border-b border-r border-slate-100 p-2 last:border-r-0",
                  inMonth ? "" : "bg-slate-50/60",
                  globalBlock ? "bg-red-50/70" : "",
                ].join(" ")}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={[
                      "grid h-6 w-6 place-items-center rounded-full text-xs font-semibold tabular-nums",
                      isToday
                        ? "bg-sea-700 text-white"
                        : inMonth
                          ? "text-slate-700"
                          : "text-slate-300",
                    ].join(" ")}
                  >
                    {dayNumber(date)}
                  </span>
                  {(day?.bookings.length ?? 0) > 0 && (
                    <span className="rounded-full bg-sea-100 px-1.5 text-xs font-semibold tabular-nums text-sea-800">
                      {day?.bookings.length}
                    </span>
                  )}
                </div>

                {globalBlock && (
                  <p className="mt-1.5 truncate rounded bg-red-100 px-1.5 py-0.5 text-[0.7rem] font-medium text-red-800">
                    Cerrado{globalBlock.reason ? `: ${globalBlock.reason}` : ""}
                  </p>
                )}

                <ul className="mt-1 space-y-1">
                  {day?.bookings.slice(0, 3).map((booking) => (
                    <li key={`${booking.id}-${date}`}>
                      <Link
                        href={`/admin/bookings?filter=all&q=${encodeURIComponent(booking.code)}`}
                        title={`${booking.code} · ${booking.customer_name} · ${SERVICE_LABEL[booking.service]}`}
                        className={[
                          "block truncate rounded px-1.5 py-0.5 text-[0.7rem] font-medium hover:opacity-80",
                          booking.status === "confirmed"
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-amber-100 text-amber-900",
                        ].join(" ")}
                      >
                        {booking.customer_name}
                      </Link>
                    </li>
                  ))}
                  {(day?.bookings.length ?? 0) > 3 && (
                    <li className="px-1.5 text-[0.7rem] text-slate-500">
                      +{(day?.bookings.length ?? 0) - 3} más
                    </li>
                  )}
                  {vehicleBlocks.map((block) => (
                    <li
                      key={block.id}
                      className="truncate rounded bg-slate-200 px-1.5 py-0.5 text-[0.7rem] text-slate-700"
                      title={block.reason ?? "Vehículo no disponible"}
                    >
                      🔧 {block.vehicle?.name ?? "Vehículo"}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* Leyenda: el color por sí solo no explica nada. */}
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
        <li className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-200" /> Confirmada
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-amber-200" /> Pendiente
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-red-200" /> Día cerrado
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-slate-300" /> Vehículo en mantenimiento
        </li>
      </ul>

      {/* --------------------------- Bloqueos --------------------------- */}
      <div className="mt-10 grid gap-8 lg:grid-cols-[380px_1fr] lg:items-start">
        <form action={blockDates} className="rounded-card border border-slate-200 bg-white p-6">
          <input type="hidden" name="redirect_to" value={`/admin/calendar?month=${current}`} />
          <h2 className="text-lg font-semibold text-sea-950">Bloquear fechas</h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="from" className="field-label">
                Desde
              </label>
              <input id="from" name="from" type="date" required min={today} className="field" />
            </div>
            <div>
              <label htmlFor="to" className="field-label">
                Hasta
              </label>
              <input id="to" name="to" type="date" min={today} className="field" />
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="vehicle_id" className="field-label">
              Alcance
            </label>
            <select id="vehicle_id" name="vehicle_id" className="field">
              <option value="">Todo el negocio (feriado / día libre)</option>
              {fleet.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  Solo {vehicle.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4">
            <label htmlFor="reason" className="field-label">
              Motivo
            </label>
            <input
              id="reason"
              name="reason"
              className="field"
              placeholder="Día de la Independencia, mantenimiento…"
            />
          </div>

          <SubmitButton pendingLabel="Bloqueando…" className="btn-primary mt-6 w-full">
            Bloquear
          </SubmitButton>
          <p className="mt-3 text-xs text-slate-500">
            Si dejas «Hasta» vacío se bloquea solo el día de inicio.
          </p>
        </form>

        <section>
          <h2 className="text-lg font-semibold text-sea-950">Próximos días bloqueados</h2>

          {upcoming.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-slate-500">
              No hay fechas bloqueadas. Todos los días están disponibles para reservar.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 overflow-hidden rounded-card border border-slate-200 bg-white">
              {upcoming.map((block) => (
                <li key={block.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <div>
                    <p className="font-medium text-slate-900">
                      {formatDateShort(block.date, "es")}
                    </p>
                    <p className="text-sm text-slate-500">
                      {block.vehicle ? `Solo ${block.vehicle.name}` : "Todo el negocio"}
                      {block.reason ? ` · ${block.reason}` : ""}
                    </p>
                  </div>
                  <form action={unblockDate}>
                    <input type="hidden" name="id" value={block.id} />
                    <input
                      type="hidden"
                      name="redirect_to"
                      value={`/admin/calendar?month=${current}`}
                    />
                    <SubmitButton
                      pendingLabel="Desbloqueando…"
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-60"
                    >
                      Desbloquear
                    </SubmitButton>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
