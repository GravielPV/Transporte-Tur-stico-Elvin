import Link from "next/link";
import { getDashboardStats } from "@/lib/admin-stats";
import { formatDate, formatDateShort, todayISO } from "@/lib/dates";
import { formatMoney } from "@/lib/format";
import { RequestsChart, StatusMeter, VehicleLoad } from "@/components/admin/charts";
import { BookingRow } from "@/components/admin/booking-card";
import { EmptyRow, FlashBanner, SectionCard, StatCard } from "@/components/admin/ui";
import { ArrowRightIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata = { title: "Resumen" };

export default async function AdminHomePage({
  searchParams,
}: {
  searchParams: Promise<{ flash?: string }>;
}) {
  const [{ flash }, stats] = await Promise.all([searchParams, getDashboardStats()]);
  const today = todayISO();

  const revenueDelta =
    stats.revenuePrevMonth > 0
      ? Math.round(
          ((stats.revenueMonth - stats.revenuePrevMonth) / stats.revenuePrevMonth) * 100,
        )
      : 0;

  return (
    <div className="container-page space-y-8 py-8">
      <header>
        <h1 className="text-2xl font-bold text-sea-950">Resumen</h1>
        <p className="mt-1 text-sm capitalize text-slate-500">{formatDate(today, "es")}</p>
        <FlashBanner flash={flash} />
      </header>

      {/* Lo primero del panel es lo que exige acción hoy: comprobantes que
          nadie ha revisado. Cada uno es un cliente esperando confirmación. */}
      {stats.proofsWaiting > 0 && (
        <div className="rounded-card border border-sand-400 bg-sand-50 px-5 py-4">
          <p className="font-semibold text-sand-900">
            {stats.proofsWaiting}{" "}
            {stats.proofsWaiting === 1
              ? "comprobante esperando revisión"
              : "comprobantes esperando revisión"}
            {stats.proofsValue > 0 && <> · {formatMoney(stats.proofsValue, "es")}</>}
          </p>
          <p className="mt-1 text-sm text-sand-900/80">
            El cliente ya transfirió y espera la confirmación. Revisa el comprobante y aprueba
            el pago.
          </p>
          <Link
            href="/admin/bookings?filter=proofs"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-sand-900 underline underline-offset-2"
          >
            Revisarlos ahora
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      )}

      {stats.overdue.length > 0 && (
        <div className="rounded-card border border-amber-300 bg-amber-50 px-5 py-4">
          <p className="font-semibold text-amber-900">
            {stats.overdue.length}{" "}
            {stats.overdue.length === 1 ? "reserva pendiente" : "reservas pendientes"} con la fecha
            ya pasada
          </p>
          <p className="mt-1 text-sm text-amber-800">
            Hay que confirmarlas, completarlas o cancelarlas para que dejen de ocupar el
            calendario.
          </p>
          <Link
            href="/admin/bookings?filter=overdue"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-900 underline underline-offset-2"
          >
            Revisarlas
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Comprobantes por revisar"
          value={String(stats.proofsWaiting)}
          hint={
            stats.proofsValue > 0 ? `${formatMoney(stats.proofsValue, "es")} por cobrar` : undefined
          }
          href="/admin/bookings?filter=proofs"
          tone={stats.proofsWaiting > 0 ? "attention" : "neutral"}
        />
        <StatCard
          label="Sin pagar"
          value={String(stats.counts.pending)}
          hint={
            stats.holdsExpired > 0
              ? `${stats.holdsExpired} con el apartado vencido`
              : stats.pipeline > 0
                ? `${formatMoney(stats.pipeline, "es")} en juego`
                : undefined
          }
          href="/admin/bookings?filter=pending"
        />
        <StatCard
          label="Servicios próximos 7 días"
          value={String(stats.upcomingWeek)}
          hint="pendientes y confirmados"
          href="/admin/bookings?filter=upcoming"
        />
        <StatCard
          label="Ingresos del mes"
          value={formatMoney(stats.revenueMonth, "es")}
          delta={revenueDelta !== 0 ? { value: revenueDelta, suffix: "%" } : undefined}
          hint={`mes anterior ${formatMoney(stats.revenuePrevMonth, "es")}`}
        />
        <StatCard
          label="Solicitudes esta semana"
          value={String(stats.requestsWeek)}
          delta={
            stats.requestsWeek - stats.requestsPrevWeek !== 0
              ? { value: stats.requestsWeek - stats.requestsPrevWeek }
              : undefined
          }
          hint={`${stats.conversion}% acaba en viaje`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <SectionCard title="Solicitudes recibidas">
          <RequestsChart data={stats.perDay} />
        </SectionCard>

        <SectionCard title="Estado de las reservas">
          <StatusMeter counts={stats.counts} />
        </SectionCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard
          title={`Hoy · ${stats.todayServices.length}`}
          action={
            <Link
              href="/admin/calendar"
              className="text-sm font-medium text-sea-700 hover:text-sea-900"
            >
              Ver calendario
            </Link>
          }
        >
          {stats.todayServices.length === 0 ? (
            <EmptyRow>No hay servicios programados para hoy.</EmptyRow>
          ) : (
            <ul className="divide-y divide-slate-100">
              {stats.todayServices.map((booking) => (
                <BookingRow key={booking.id} booking={booking} />
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard title={`Mañana · ${stats.tomorrowServices.length}`}>
          {stats.tomorrowServices.length === 0 ? (
            <EmptyRow>Mañana no hay servicios programados.</EmptyRow>
          ) : (
            <ul className="divide-y divide-slate-100">
              {stats.tomorrowServices.map((booking) => (
                <BookingRow key={booking.id} booking={booking} />
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <SectionCard
          title="Últimas solicitudes"
          action={
            <Link
              href="/admin/bookings?filter=all"
              className="text-sm font-medium text-sea-700 hover:text-sea-900"
            >
              Ver todas
            </Link>
          }
        >
          {stats.latest.length === 0 ? (
            <EmptyRow>Todavía no ha entrado ninguna reserva.</EmptyRow>
          ) : (
            <ul className="divide-y divide-slate-100">
              {stats.latest.map((booking) => (
                <li key={booking.id} className="flex items-center gap-4 px-5 py-3">
                  <span className="font-mono text-xs font-bold text-sea-900">{booking.code}</span>
                  <span className="min-w-0 flex-1 truncate text-sm text-slate-700">
                    {booking.customer_name}
                  </span>
                  <span className="shrink-0 text-sm text-slate-500">
                    {formatDateShort(booking.service_date, "es")}
                  </span>
                  <span className="shrink-0 text-sm font-medium tabular-nums text-slate-700">
                    {formatMoney(booking.quoted_price, "es")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard title="Carga de la flota · 30 días">
          <VehicleLoad data={stats.vehicleLoad} />
        </SectionCard>
      </div>

      {stats.topTours.length > 0 && (
        <SectionCard title="Excursiones más pedidas">
          <ul className="divide-y divide-slate-100">
            {stats.topTours.map((tour) => (
              <li key={tour.title} className="flex items-center justify-between px-5 py-3">
                <span className="text-sm text-slate-700">{tour.title}</span>
                <span className="text-sm font-semibold tabular-nums text-slate-900">
                  {tour.count}
                </span>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}
    </div>
  );
}
