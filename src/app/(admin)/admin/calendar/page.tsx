import { createClient } from "@/lib/supabase/server";
import { blockDates, unblockDate } from "@/app/actions/admin";
import { formatDateShort, todayISO } from "@/lib/dates";
import type { BlockedDate, Vehicle } from "@/lib/types";

export const dynamic = "force-dynamic";

interface BlockRow extends BlockedDate {
  vehicle: Pick<Vehicle, "name"> | null;
}

export default async function AdminCalendarPage() {
  const supabase = await createClient();
  const today = todayISO();

  const [{ data: blocks }, { data: vehicles }] = await Promise.all([
    supabase
      .from("blocked_dates")
      .select("*, vehicle:vehicles(name)")
      .gte("date", today)
      .order("date", { ascending: true }),
    supabase.from("vehicles").select("*").eq("active", true).order("sort_order"),
  ]);

  const rows = (blocks ?? []) as unknown as BlockRow[];
  const fleet = (vehicles ?? []) as Vehicle[];

  return (
    <div className="container-page py-8">
      <h1 className="text-2xl font-bold text-sea-950">Calendario</h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-500">
        Bloquea feriados, vacaciones o días de mantenimiento. Los días bloqueados desaparecen del
        calendario de reservas del sitio: nadie podrá reservar esas fechas.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[380px_1fr] lg:items-start">
        <form action={blockDates} className="rounded-card border border-slate-200 bg-white p-6">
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

          <button type="submit" className="btn-primary mt-6 w-full">
            Bloquear
          </button>
          <p className="mt-3 text-xs text-slate-500">
            Si dejas «Hasta» vacío se bloquea solo el día de inicio.
          </p>
        </form>

        <section>
          <h2 className="text-lg font-semibold text-sea-950">Próximos días bloqueados</h2>

          {rows.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-slate-500">
              No hay fechas bloqueadas. Todos los días están disponibles para reservar.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 overflow-hidden rounded-card border border-slate-200 bg-white">
              {rows.map((block) => (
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
                    <button
                      type="submit"
                      className="rounded-full border border-slate-200 px-4 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
                    >
                      Desbloquear
                    </button>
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
