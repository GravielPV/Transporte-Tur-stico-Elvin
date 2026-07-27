import Link from "next/link";
import {
  assignVehicle,
  extendHold,
  rejectPayment,
  updateBookingDetails,
  updateBookingStatus,
  verifyPayment,
} from "@/app/actions/admin";
import { formatDateShort, formatTime } from "@/lib/dates";
import { formatMoney } from "@/lib/format";
import { amountDue, bookingUrl } from "@/lib/bookings";
import { site } from "@/config/site";
import { WhatsAppIcon } from "@/components/icons";
import { SubmitButton } from "@/components/admin/submit-button";
import {
  PAYMENT_BADGE,
  PAYMENT_LABEL,
  SERVICE_BADGE,
  SERVICE_LABEL,
  STATUS_BADGE,
  STATUS_LABEL,
} from "@/components/admin/ui";
import { holdExpired, type BookingStatus, type BookingWithRelations, type Vehicle } from "@/lib/types";

/**
 * Mensaje de WhatsApp ya redactado con los datos de la reserva: el operador
 * solo tiene que pulsar enviar. Escribirlo a mano cada vez era el paso más
 * lento del proceso.
 */
function whatsappHref(booking: BookingWithRelations) {
  const when = `${formatDateShort(booking.service_date, "es")}${
    booking.service_time ? ` a las ${formatTime(booking.service_time, "es")}` : ""
  }`;

  const message =
    `Hola ${booking.customer_name}, le escribimos de ${site.name} sobre su reserva ` +
    `${booking.code} (${SERVICE_LABEL[booking.service].toLowerCase()}, ${when}).`;

  return `https://wa.me/${booking.customer_phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

/** Ficha completa con todas las acciones. Se usa en la lista de reservas. */
export function BookingCard({
  booking,
  fleet,
  redirectTo,
  proofUrl,
}: {
  booking: BookingWithRelations;
  fleet: Vehicle[];
  redirectTo: string;
  /** Enlace firmado al comprobante; null si no hay o no se pudo firmar. */
  proofUrl?: string | null;
}) {
  const overCapacity =
    booking.vehicle !== null && booking.passengers > booking.vehicle.capacity;
  const expired = holdExpired(booking);
  const due = amountDue(booking.quoted_price);

  return (
    <li className="rounded-card border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold text-sea-900">{booking.code}</span>
            <span className={`badge ${STATUS_BADGE[booking.status]}`}>
              {STATUS_LABEL[booking.status]}
            </span>
            <span className={`badge ${PAYMENT_BADGE[booking.payment_status]}`}>
              {PAYMENT_LABEL[booking.payment_status]}
            </span>
            <span className={`badge ${SERVICE_BADGE[booking.service]}`}>
              {SERVICE_LABEL[booking.service]}
            </span>
          </div>
          <p className="mt-2 text-lg font-semibold text-slate-900">{booking.customer_name}</p>
          <p className="text-sm text-slate-500">
            <a href={`tel:${booking.customer_phone}`} className="hover:text-sea-700">
              {booking.customer_phone}
            </a>
            {" · "}
            <a href={`mailto:${booking.customer_email}`} className="hover:text-sea-700">
              {booking.customer_email}
            </a>
          </p>
        </div>

        <a
          href={whatsappHref(booking)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1fb757]"
        >
          <WhatsAppIcon className="h-4 w-4" />
          Escribir
        </a>
      </div>

      {overCapacity && (
        <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900">
          El vehículo asignado ({booking.vehicle?.capacity} plazas) no cubre los{" "}
          {booking.passengers} pasajeros de esta reserva.
        </p>
      )}

      <dl className="mt-4 grid gap-x-6 gap-y-2 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Fecha">
          {formatDateShort(booking.service_date, "es")}
          {booking.end_date && booking.end_date !== booking.service_date && (
            <> → {formatDateShort(booking.end_date, "es")}</>
          )}
        </Field>
        <Field label="Hora">{formatTime(booking.service_time, "es")}</Field>
        <Field label="Pasajeros">{booking.passengers}</Field>
        {booking.tour && <Field label="Excursión">{booking.tour.title_es}</Field>}
        {booking.pickup_location && <Field label="Recogida">{booking.pickup_location}</Field>}
        {booking.dropoff_location && <Field label="Destino">{booking.dropoff_location}</Field>}
        {booking.flight_number && <Field label="Vuelo">{booking.flight_number}</Field>}
        <Field label="Precio">{formatMoney(booking.quoted_price, "es")}</Field>
        <Field label="Solicitada">{formatDateShort(booking.created_at.slice(0, 10), "es")}</Field>
      </dl>

      {booking.notes && (
        <p className="mt-3 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
          <span className="font-medium text-slate-700">Comentario del cliente: </span>
          {booking.notes}
        </p>
      )}

      {/* ------------------------------ Pago ------------------------------ */}
      <PaymentBlock
        booking={booking}
        redirectTo={redirectTo}
        proofUrl={proofUrl}
        due={due}
        expired={expired}
      />


      <div className="mt-5 flex flex-wrap items-end gap-3 border-t border-slate-100 pt-4">
        {(["confirmed", "completed", "cancelled"] as BookingStatus[])
          .filter((status) => status !== booking.status)
          .map((status) => (
            <form key={status} action={updateBookingStatus}>
              <input type="hidden" name="id" value={booking.id} />
              <input type="hidden" name="status" value={status} />
              <input type="hidden" name="redirect_to" value={redirectTo} />
              <SubmitButton
                pendingLabel="Un momento…"
                className={[
                  "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-60",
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
              </SubmitButton>
            </form>
          ))}

        <form action={assignVehicle} className="flex items-end gap-2">
          <input type="hidden" name="id" value={booking.id} />
          <input type="hidden" name="redirect_to" value={redirectTo} />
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
          <SubmitButton pendingLabel="Asignando…" className="btn-secondary px-4 py-2">
            Asignar
          </SubmitButton>
        </form>
      </div>

      <form
        action={updateBookingDetails}
        className="mt-4 flex flex-wrap items-end gap-3 border-t border-slate-100 pt-4"
      >
        <input type="hidden" name="id" value={booking.id} />
        <input type="hidden" name="redirect_to" value={redirectTo} />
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
        <SubmitButton pendingLabel="Guardando…" className="btn-secondary px-4 py-2">
          Guardar
        </SubmitButton>
      </form>
    </li>
  );
}

/**
 * Bloque de pago: comprobante, verificación y rechazo.
 *
 * Es la bandeja de trabajo real del administrador —mira el screenshot, cuadra
 * el monto y aprueba—, así que va destacado y no escondido entre los demás
 * campos.
 */
function PaymentBlock({
  booking,
  redirectTo,
  proofUrl,
  due,
  expired,
}: {
  booking: BookingWithRelations;
  redirectTo: string;
  proofUrl?: string | null;
  due: number | null;
  expired: boolean;
}) {
  const waiting = booking.payment_status === "proof_submitted";
  const settled = booking.payment_status === "verified";
  const link = bookingUrl(booking.code, booking.access_token, booking.locale);

  // El monto declarado por el cliente no siempre coincide con lo que se le
  // pidió; marcarlo evita aprobar un pago corto por descuido.
  const mismatch =
    due !== null &&
    booking.amount_paid !== null &&
    Math.abs(Number(booking.amount_paid) - due) > 0.5;

  return (
    <section
      className={`mt-4 rounded-xl border p-4 ${
        waiting
          ? "border-sand-300 bg-sand-50"
          : settled
            ? "border-emerald-200 bg-emerald-50/50"
            : "border-slate-200 bg-slate-50"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-sea-950">
          Pago · {PAYMENT_LABEL[booking.payment_status]}
        </h3>
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-medium text-sea-700 hover:underline"
        >
          Ver la página del cliente ↗
        </a>
      </div>

      <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2 text-sm">
        <div>
          <dt className="text-xs uppercase tracking-wide text-slate-400">A cobrar</dt>
          <dd className="font-medium text-slate-800">
            {due === null ? "Sin precio aún" : formatMoney(due, "es")}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-slate-400">Declarado</dt>
          <dd className={`font-medium ${mismatch ? "text-red-700" : "text-slate-800"}`}>
            {formatMoney(booking.amount_paid, "es")}
            {mismatch && " ⚠"}
          </dd>
        </div>
        {booking.payment_reference && (
          <div>
            <dt className="text-xs uppercase tracking-wide text-slate-400">Referencia</dt>
            <dd className="font-mono text-slate-800">{booking.payment_reference}</dd>
          </div>
        )}
        {booking.hold_expires_at && booking.status === "pending" && (
          <div>
            <dt className="text-xs uppercase tracking-wide text-slate-400">Apartado</dt>
            <dd className={`font-medium ${expired ? "text-red-700" : "text-slate-800"}`}>
              {expired ? "Vencido — fecha liberada" : `hasta ${formatDateShort(booking.hold_expires_at.slice(0, 10), "es")}`}
            </dd>
          </div>
        )}
      </dl>

      {mismatch && (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
          El monto declarado no coincide con lo que había que cobrar. Revisa el comprobante
          antes de confirmar.
        </p>
      )}

      {/* Comprobante */}
      {booking.payment_proof_path ? (
        <div className="mt-4">
          {proofUrl ? (
            <a href={proofUrl} target="_blank" rel="noopener noreferrer" className="inline-block">
              {booking.payment_proof_path.endsWith(".pdf") ? (
                <span className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-sea-800 hover:bg-slate-50">
                  📄 Abrir comprobante (PDF)
                </span>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={proofUrl}
                  alt={`Comprobante de la reserva ${booking.code}`}
                  className="max-h-64 rounded-lg border border-slate-300 bg-white object-contain"
                />
              )}
            </a>
          ) : (
            <p className="text-xs text-slate-500">
              No se pudo abrir el comprobante. Recarga la página.
            </p>
          )}
          {booking.payment_proof_uploaded_at && (
            <p className="mt-1.5 text-xs text-slate-500">
              Enviado el{" "}
              {formatDateShort(booking.payment_proof_uploaded_at.slice(0, 10), "es")}
            </p>
          )}
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-500">
          El cliente todavía no ha subido ningún comprobante.
        </p>
      )}

      {booking.payment_note && (
        <p className="mt-3 rounded-lg bg-white px-3 py-2 text-xs text-slate-600">
          <span className="font-semibold">Motivo del rechazo: </span>
          {booking.payment_note}
        </p>
      )}

      {/* Acciones */}
      {!settled && (
        <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-slate-200 pt-4">
          <form action={verifyPayment} className="flex flex-wrap items-end gap-2">
            <input type="hidden" name="id" value={booking.id} />
            <input type="hidden" name="redirect_to" value={redirectTo} />
            <div>
              <label className="field-label text-xs" htmlFor={`paid-${booking.id}`}>
                Monto recibido ({site.currencySymbol})
              </label>
              <input
                id={`paid-${booking.id}`}
                name="amount_paid"
                type="number"
                step="0.01"
                defaultValue={booking.amount_paid ?? due ?? ""}
                className="field w-36 py-2"
              />
            </div>
            <div>
              <label className="field-label text-xs" htmlFor={`ref-${booking.id}`}>
                Referencia
              </label>
              <input
                id={`ref-${booking.id}`}
                name="payment_reference"
                defaultValue={booking.payment_reference ?? ""}
                className="field w-40 py-2"
              />
            </div>
            <SubmitButton
              pendingLabel="Verificando…"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              Verificar y confirmar
            </SubmitButton>
          </form>

          <form action={rejectPayment} className="flex flex-wrap items-end gap-2">
            <input type="hidden" name="id" value={booking.id} />
            <input type="hidden" name="redirect_to" value={redirectTo} />
            <div>
              <label className="field-label text-xs" htmlFor={`note-${booking.id}`}>
                Motivo del rechazo (lo ve el cliente)
              </label>
              <input
                id={`note-${booking.id}`}
                name="payment_note"
                className="field w-64 py-2"
                placeholder="El monto no coincide, la imagen no se lee…"
              />
            </div>
            <SubmitButton
              pendingLabel="Rechazando…"
              className="inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
            >
              Rechazar
            </SubmitButton>
          </form>

          {booking.status === "pending" && booking.payment_status === "unpaid" && (
            <form action={extendHold}>
              <input type="hidden" name="id" value={booking.id} />
              <input type="hidden" name="hours" value="24" />
              <input type="hidden" name="redirect_to" value={redirectTo} />
              <SubmitButton
                pendingLabel="Ampliando…"
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-60"
              >
                {expired ? "Reactivar 24 h" : "Ampliar 24 h"}
              </SubmitButton>
            </form>
          )}
        </div>
      )}
    </section>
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

/** Fila compacta para la agenda y las listas de la portada del panel. */
export function BookingRow({ booking }: { booking: BookingWithRelations }) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
      <span className="w-14 shrink-0 text-sm font-semibold tabular-nums text-sea-900">
        {booking.service_time ? formatTime(booking.service_time, "es") : "—"}
      </span>

      <div className="min-w-40 flex-1">
        <p className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-slate-900">{booking.customer_name}</span>
          <span className={`badge ${STATUS_BADGE[booking.status]}`}>
            {STATUS_LABEL[booking.status]}
          </span>
        </p>
        <p className="mt-0.5 truncate text-sm text-slate-500">
          {SERVICE_LABEL[booking.service]}
          {booking.tour ? ` · ${booking.tour.title_es}` : ""}
          {booking.pickup_location ? ` · ${booking.pickup_location}` : ""}
          {" · "}
          {booking.passengers} pax
        </p>
      </div>

      <span className="text-sm text-slate-500">{booking.vehicle?.name ?? "Sin vehículo"}</span>

      <a
        href={whatsappHref(booking)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Escribir a ${booking.customer_name} por WhatsApp`}
        className="grid h-8 w-8 place-items-center rounded-full bg-[#25D366] text-white hover:bg-[#1fb757]"
      >
        <WhatsAppIcon className="h-4 w-4" />
      </a>

      <Link
        href={`/admin/bookings?q=${encodeURIComponent(booking.code)}&filter=all`}
        className="text-sm font-medium text-sea-700 hover:text-sea-900"
      >
        Abrir
      </Link>
    </li>
  );
}
