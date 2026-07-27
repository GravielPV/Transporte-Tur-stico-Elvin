import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/dates";
import { formatMoney } from "@/lib/format";
import {
  BOOKING_FILTERS,
  applyBookingFilters,
  filtersToQuery,
  parseFilters,
} from "@/lib/booking-filters";
import { signProofUrls } from "@/lib/proofs";
import { BookingCard } from "@/components/admin/booking-card";
import { FlashBanner, SERVICE_LABEL } from "@/components/admin/ui";
import type { BookingWithRelations, ServiceType, Vehicle } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Reservas" };

const PAGE_SIZE = 25;

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{
    filter?: string;
    q?: string;
    service?: string;
    from?: string;
    to?: string;
    page?: string;
    flash?: string;
  }>;
}) {
  const params = await searchParams;
  const filters = parseFilters(params);
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const supabase = await createClient();
  const today = todayISO();

  const rowsQuery = applyBookingFilters(
    supabase
      .from("bookings")
      .select(
        "*, vehicle:vehicles(id, name, capacity), tour:tours(id, title_es, title_en)",
        { count: "exact" },
      ),
    filters,
    today,
  )
    // Las que están por venir primero; el histórico, de más reciente a más
    // antiguo, queda al final de la lista.
    .order("service_date", { ascending: filters.filter !== "all" })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  // Contadores de cada pestaña: se piden con `head` para traer solo el número,
  // sin las filas.
  const countQueries = BOOKING_FILTERS.map((item) =>
    applyBookingFilters(
      supabase.from("bookings").select("id", { count: "exact", head: true }),
      { ...filters, filter: item.key },
      today,
    ),
  );

  const [rowsRes, vehiclesRes, ...countResults] = await Promise.all([
    rowsQuery,
    supabase.from("vehicles").select("*").eq("active", true).order("sort_order"),
    ...countQueries,
  ]);

  const rows = (rowsRes.data ?? []) as unknown as BookingWithRelations[];
  const fleet = (vehiclesRes.data ?? []) as Vehicle[];

  // Los comprobantes viven en un bucket privado: se firma un enlace por cada
  // uno, todos de una vez, en lugar de una llamada por ficha.
  const proofUrls = await signProofUrls(
    rows.map((booking) => booking.payment_proof_path).filter((p): p is string => Boolean(p)),
  );
  const total = rowsRes.count ?? rows.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const counts = countResults.map((result) => result.count ?? 0);

  const totalValue = rows.reduce(
    (sum, booking) => sum + (booking.quoted_price ? Number(booking.quoted_price) : 0),
    0,
  );

  const query = filtersToQuery(filters);
  const currentUrl = `/admin/bookings${query ? `?${query}` : ""}`;

  return (
    <div className="container-page py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-sea-950">Reservas</h1>
          <p className="mt-1 text-sm text-slate-500">
            {total} {total === 1 ? "reserva" : "reservas"}
            {totalValue > 0 && <> · {formatMoney(totalValue, "es")} en esta página</>}
          </p>
        </div>

        <a
          href={`/admin/bookings/export${query ? `?${query}` : ""}`}
          className="btn-secondary px-4 py-2"
          download
        >
          Descargar CSV
        </a>
      </div>

      <FlashBanner flash={params.flash} />

      <nav className="mt-6 flex flex-wrap gap-2">
        {BOOKING_FILTERS.map((item, index) => (
          <Link
            key={item.key}
            href={`/admin/bookings?${filtersToQuery(filters, { filter: item.key })}`}
            className={[
              "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
              filters.filter === item.key
                ? "bg-sea-700 text-white"
                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100",
            ].join(" ")}
          >
            {item.label}
            <span
              className={`rounded-full px-1.5 text-xs tabular-nums ${
                filters.filter === item.key ? "bg-white/20" : "bg-slate-100 text-slate-500"
              }`}
            >
              {counts[index]}
            </span>
          </Link>
        ))}
      </nav>

      {/* Búsqueda y filtros finos. Es un GET normal: los filtros quedan en la
          URL, así que el enlace se puede guardar o compartir. */}
      <form className="mt-4 flex flex-wrap items-end gap-3 rounded-card border border-slate-200 bg-white p-4">
        <input type="hidden" name="filter" value={filters.filter} />

        <div>
          <label htmlFor="q" className="field-label text-xs">
            Buscar
          </label>
          <input
            id="q"
            name="q"
            defaultValue={filters.q}
            placeholder="Nombre, código, teléfono o correo"
            className="field w-64 py-2"
          />
        </div>

        <div>
          <label htmlFor="service" className="field-label text-xs">
            Servicio
          </label>
          <select
            id="service"
            name="service"
            defaultValue={filters.service}
            className="field w-44 py-2"
          >
            <option value="">Todos</option>
            {(Object.keys(SERVICE_LABEL) as ServiceType[]).map((service) => (
              <option key={service} value={service}>
                {SERVICE_LABEL[service]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="from" className="field-label text-xs">
            Desde
          </label>
          <input
            id="from"
            name="from"
            type="date"
            defaultValue={filters.from}
            className="field w-40 py-2"
          />
        </div>

        <div>
          <label htmlFor="to" className="field-label text-xs">
            Hasta
          </label>
          <input
            id="to"
            name="to"
            type="date"
            defaultValue={filters.to}
            className="field w-40 py-2"
          />
        </div>

        <button type="submit" className="btn-primary px-5 py-2.5">
          Filtrar
        </button>
        {query !== `filter=${filters.filter}` && (
          <Link
            href={`/admin/bookings?filter=${filters.filter}`}
            className="px-2 py-2.5 text-sm font-medium text-slate-500 hover:text-sea-700"
          >
            Limpiar
          </Link>
        )}
      </form>

      {rowsRes.error && (
        <p className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          No se pudieron cargar las reservas: {rowsRes.error.message}
        </p>
      )}

      {rows.length === 0 ? (
        <p className="mt-10 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center text-slate-500">
          No hay reservas con estos filtros.
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {rows.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              fleet={fleet}
              redirectTo={currentUrl}
              proofUrl={
                booking.payment_proof_path
                  ? (proofUrls.get(booking.payment_proof_path) ?? null)
                  : null
              }
            />
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav className="mt-8 flex items-center justify-between gap-4">
          <PageLink
            href={`/admin/bookings?${query}&page=${page - 1}`}
            disabled={page === 1}
            label="← Anteriores"
          />
          <span className="text-sm text-slate-500">
            Página {page} de {pages}
          </span>
          <PageLink
            href={`/admin/bookings?${query}&page=${page + 1}`}
            disabled={page >= pages}
            label="Siguientes →"
          />
        </nav>
      )}
    </div>
  );
}

function PageLink({
  href,
  disabled,
  label,
}: {
  href: string;
  disabled: boolean;
  label: string;
}) {
  if (disabled) {
    return <span className="text-sm text-slate-300">{label}</span>;
  }
  return (
    <Link href={href} className="btn-secondary px-4 py-2">
      {label}
    </Link>
  );
}
