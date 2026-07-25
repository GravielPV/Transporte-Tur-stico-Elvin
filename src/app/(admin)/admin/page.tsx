import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { assignVehicle, updateBookingDetails, updateBookingStatus } from "@/app/actions/admin";
import { formatDateShort, formatTime, todayISO } from "@/lib/dates";
import { formatMoney } from "@/lib/format";
import type { BookingStatus, BookingWithRelations, Vehicle } from "@/lib/types";
import { site } from "@/config/site";
import { WhatsAppIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  completed: "Completada",
};

const STATUS_STYLE: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-700",
  completed: "bg-slate-200 text-slate-700",
};

const SERVICE_LABEL = {
  transfer: "Traslado",
  tour: "Excursión",
  daily_rental: "Renta por día",
} as const;

const FILTERS: { key: string; label: string }[] = [
  { key: "pending", label: "Pendientes" },
  { key: "confirmed", label: "Confirmadas" },
  { key: "upcoming", label: "Próximas" },
  { key: "all", label: "Todas" },
];

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; q?: string }>;
}) {
  const { filter = "pending", q = "" } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("bookings")
    .select(
      "*, vehicle:vehicles(id, name, capacity), tour:tours(id, title_es, title_en)",
    )
    .order("service_date", { ascending: true })
    .limit(200);

  if (filter === "pending") query = query.eq("status", "pending");
  else if (filter === "confirmed") query = query.eq("status", "confirmed");
  else if (filter === "upcoming")
    query = query.gte("service_date", todayISO()).in("status", ["pending", "confirmed"]);

  if (q) query = query.or(`customer_name.ilike.%${q}%,code.ilike.%${q}%,customer_phone.ilike.%${q}%`);

  const [{ data: bookings, error }, { data: vehicles }] = await Promise.all([
    query,
    supabase.from("vehicles").select("*").eq("active", true).order("sort_order"),
  ]);

  const rows = (bookings ?? []) as unknown as BookingWithRelations[];
  const fleet = (vehicles ?? []) as Vehicle[];

  return (
    <div className="container-page py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-sea-950">Reservas</h1>
          <p className="mt-1 text-sm text-slate-500">
            {rows.length} {rows.length === 1 ? "reserva" : "reservas"}
          </p>
        </div>

        <form className="flex gap-2">
          <input type="hidden" name="filter" value={filter} />
          <input
            name="q"
            defaultValue={q}
            placeholder="Nombre, código o teléfono"
            className="field w-56"
          />
          <button type="submit" className="btn-secondary px-4 py-2">
            Buscar
          </button>
        </form>
      </div>

      <nav className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <Link
            key={item.key}
            href={`/admin?filter=${item.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
            className={[
              "rounded-full px-4 py-2 text-sm font-medium transition-colors",
              filter === item.key
                ? "bg-sea-700 text-white"
                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100",
            ].join(" ")}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {error && (
        <p className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          No se pudieron cargar las reservas: {error.message}
        </p>
      )}

      {rows.length === 0 ? (
        <p className="mt-10 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center text-slate-500">
          No hay reservas con este filtro.
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {rows.map((booking) => (
            <BookingCard key={booking.id} booking={booking} fleet={fleet} />
          ))}
        </ul>
      )}
    </div>
  );
}

function BookingCard({
  booking,
  fleet,
}: {
  booking: BookingWithRelations;
  fleet: Vehicle[];
}) {
  const whatsapp = `https://wa.me/${booking.customer_phone.replace(/\D/g, "")}?text=${encodeURIComponent(
    `Hola ${booking.customer_name}, le escribimos de ${site.name} por su reserva ${booking.code}.`,
  )}`;

  return (
    <li className="rounded-card border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold text-sea-900">{booking.code}</span>
            <span className={`badge ${STATUS_STYLE[booking.status]}`}>
              {STATUS_LABEL[booking.status]}
            </span>
            <span className="badge bg-sea-50 text-sea-700">{SERVICE_LABEL[booking.service]}</span>
          </div>
          <p className="mt-2 text-lg font-semibold text-slate-900">{booking.customer_name}</p>
          <p className="text-sm text-slate-500">
            {booking.customer_phone} · {booking.customer_email}
          </p>
        </div>

        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1fb757]"
        >
          <WhatsAppIcon className="h-4 w-4" />
          Escribir
        </a>
      </div>

      <dl className="mt-4 grid gap-x-6 gap-y-2 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Fecha">
          {formatDateShort(booking.service_date, "es")}
          {booking.end_date && booking.end_date !== booking.service_date && (
            <> → {formatDateShort(booking.end_date, "es")}</>
          )}
        </Field>
        <Field label="Hora">{formatTime(booking.service_time, "es")}</Field>
        <Field label="Pasajeros">{booking.passengers}</Field>
        {booking.tour && (
          <Field label="Excursión">{booking.tour.title_es}</Field>
        )}
        {booking.pickup_location && <Field label="Recogida">{booking.pickup_location}</Field>}
        {booking.dropoff_location && <Field label="Destino">{booking.dropoff_location}</Field>}
        {booking.flight_number && <Field label="Vuelo">{booking.flight_number}</Field>}
        <Field label="Estimado">{formatMoney(booking.quoted_price, "es")}</Field>
      </dl>

      {booking.notes && (
        <p className="mt-3 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
          <span className="font-medium text-slate-700">Comentario del cliente: </span>
          {booking.notes}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-end gap-3 border-t border-slate-100 pt-4">
        {/* Cambio de estado */}
        {(["confirmed", "completed", "cancelled"] as BookingStatus[])
          .filter((status) => status !== booking.status)
          .map((status) => (
            <form key={status} action={updateBookingStatus}>
              <input type="hidden" name="id" value={booking.id} />
              <input type="hidden" name="status" value={status} />
              <button
                type="submit"
                className={[
                  "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                  status === "confirmed"
                    ? "bg-emerald-600 text-white hover:bg-emerald-700"
                    : status === "cancelled"
                      ? "border border-red-200 text-red-700 hover:bg-red-50"
                      : "border border-slate-200 text-slate-600 hover:bg-slate-100",
                ].join(" ")}
              >
                {status === "confirmed"
                  ? "Confirmar"
                  : status === "completed"
                    ? "Marcar completada"
                    : "Cancelar"}
              </button>
            </form>
          ))}

        {/* Asignación de vehículo */}
        <form action={assignVehicle} className="flex items-end gap-2">
          <input type="hidden" name="id" value={booking.id} />
          <div>
            <label className="field-label text-xs" htmlFor={`vehicle-${booking.id}`}>
              Vehículo
            </label>
            <select
              id={`vehicle-${booking.id}`}
              name="vehicle_id"
              defaultValue={booking.vehicle_id ?? ""}
              className="field w-52 py-2"
            >
              <option value="">Sin asignar</option>
              {fleet.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.name} ({vehicle.capacity})
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-secondary px-4 py-2">
            Asignar
          </button>
        </form>
      </div>

      {/* Precio final y notas internas */}
      <form
        action={updateBookingDetails}
        className="mt-4 flex flex-wrap items-end gap-3 border-t border-slate-100 pt-4"
      >
        <input type="hidden" name="id" value={booking.id} />
        <div>
          <label className="field-label text-xs" htmlFor={`price-${booking.id}`}>
            Precio final ({site.currencySymbol})
          </label>
          <input
            id={`price-${booking.id}`}
            name="quoted_price"
            type="number"
            step="0.01"
            defaultValue={booking.quoted_price ?? ""}
            className="field w-36 py-2"
          />
        </div>
        <div className="min-w-56 flex-1">
          <label className="field-label text-xs" htmlFor={`notes-${booking.id}`}>
            Notas internas
          </label>
          <input
            id={`notes-${booking.id}`}
            name="admin_notes"
            defaultValue={booking.admin_notes ?? ""}
            className="field py-2"
            placeholder="Chofer asignado, acuerdos de pago…"
          />
        </div>
        <button type="submit" className="btn-secondary px-4 py-2">
          Guardar
        </button>
      </form>
    </li>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="font-medium text-slate-800">{children}</dd>
    </div>
  );
}
