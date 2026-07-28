import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLocale, path, type Locale } from "@/i18n/config";
import { amountDue, bookingUrl, getBookingByToken } from "@/lib/bookings";
import { getPaymentAccounts } from "@/lib/payment-accounts";
import { formatDate, formatDateShort, formatTime } from "@/lib/dates";
import { formatDop, formatUsdApprox } from "@/lib/format";
import { whatsappLink } from "@/config/site";
import { holdExpired, type BookingWithRelations } from "@/lib/types";
import { CopyButton, PaymentProofForm } from "@/components/booking/payment-proof-form";
import { CheckIcon, ClockIcon, WhatsAppIcon } from "@/components/icons";

// Página privada de un cliente: nunca debe aparecer en un buscador.
export const metadata: Metadata = { robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Estado que se le enseña al cliente, resumiendo reserva + pago en uno. */
type View = "pending" | "reviewing" | "confirmed" | "rejected" | "cancelled" | "completed";

function viewStatus(booking: BookingWithRelations): View {
  if (booking.status === "cancelled") return "cancelled";
  if (booking.status === "completed") return "completed";
  if (booking.status === "confirmed") return "confirmed";
  if (booking.payment_status === "proof_submitted") return "reviewing";
  if (booking.payment_status === "rejected") return "rejected";
  if (booking.payment_status === "verified") return "confirmed";
  return "pending";
}

const TONE: Record<View, string> = {
  pending: "border-amber-300 bg-amber-50 text-amber-900",
  reviewing: "border-sea-300 bg-sea-50 text-sea-900",
  confirmed: "border-emerald-300 bg-emerald-50 text-emerald-900",
  rejected: "border-red-300 bg-red-50 text-red-900",
  cancelled: "border-slate-300 bg-slate-100 text-slate-700",
  completed: "border-slate-300 bg-slate-100 text-slate-700",
};

export default async function ReservationPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; code: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const [{ locale, code }, { t: token }] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) notFound();
  const typedLocale = locale as Locale;
  const dict = getDictionary(typedLocale);

  const booking = token ? await getBookingByToken(code.toUpperCase(), token) : null;

  if (!booking) {
    return (
      <div className="container-page flex min-h-[60vh] max-w-xl flex-col items-center justify-center py-20 text-center">
        <h1 className="text-2xl font-bold text-sea-950">{dict.reservation.notFound.title}</h1>
        <p className="mt-3 text-slate-600">{dict.reservation.notFound.body}</p>
        <a
          href={whatsappLink(dict.contact.defaultMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1fb757]"
        >
          <WhatsAppIcon className="h-4 w-4" />
          {dict.reservation.whatsapp}
        </a>
        <Link href={path("home", typedLocale)} className="btn-secondary mt-3">
          {dict.booking.success.home}
        </Link>
      </div>
    );
  }

  const view = viewStatus(booking);
  const expired = holdExpired(booking);
  const due = amountDue(booking.quoted_price);
  const link = bookingUrl(booking.code, booking.access_token, typedLocale);
  const accounts = getPaymentAccounts();

  // Solo tiene sentido pedir el comprobante mientras la reserva siga viva.
  const canUpload = view === "pending" || view === "rejected" || view === "reviewing";

  const whatsappMessage =
    typedLocale === "es"
      ? `Hola, escribo por mi reserva ${booking.code}.`
      : `Hi, I'm writing about my booking ${booking.code}.`;

  return (
    <div className="container-page max-w-3xl py-14">
      <p className="text-sm font-semibold uppercase tracking-wide text-sea-700">
        {dict.reservation.title}
      </p>

      {/* -------------------- Código y enlace privado -------------------- */}
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">
            {dict.reservation.code}
          </p>
          <p className="text-4xl font-bold tracking-widest text-sea-900">{booking.code}</p>
        </div>
        <CopyButton
          value={link}
          label={dict.reservation.copyLink}
          copiedLabel={dict.reservation.copied}
        />
      </div>
      <p className="mt-2 text-sm text-slate-500">{dict.reservation.saveLink}</p>

      {/* ---------------------------- Estado ---------------------------- */}
      <div className={`mt-8 rounded-card border px-5 py-4 ${TONE[view]}`}>
        <p className="font-semibold">{dict.reservation.status[view]}</p>
        <p className="mt-1 text-sm">{dict.reservation.statusHelp[view]}</p>

        {view === "rejected" && booking.payment_note && (
          <p className="mt-3 rounded-lg bg-white/70 px-4 py-2.5 text-sm">
            <span className="font-semibold">Motivo: </span>
            {booking.payment_note}
          </p>
        )}

        {view === "reviewing" && booking.payment_proof_uploaded_at && (
          <p className="mt-3 flex items-center gap-1.5 text-sm">
            <CheckIcon className="h-4 w-4" />
            {dict.reservation.upload.sentAt}{" "}
            {formatDateShort(booking.payment_proof_uploaded_at.slice(0, 10), typedLocale)}
          </p>
        )}
      </div>

      {/* ------------------------- Plazo del apartado ------------------------- */}
      {view === "pending" && booking.hold_expires_at && (
        <div
          className={`mt-4 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            expired
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-slate-200 bg-slate-50 text-slate-600"
          }`}
        >
          <ClockIcon className="mt-0.5 h-4 w-4 shrink-0" />
          {expired ? (
            <p>{dict.reservation.hold.expired}</p>
          ) : (
            <p>
              <span className="font-semibold">{dict.reservation.hold.label}: </span>
              {new Intl.DateTimeFormat(typedLocale === "es" ? "es-DO" : "en-US", {
                dateStyle: "long",
                timeStyle: "short",
                timeZone: "America/Santo_Domingo",
              }).format(new Date(booking.hold_expires_at))}
              . {dict.reservation.hold.warning}
            </p>
          )}
        </div>
      )}

      {/* ------------------------- Datos del servicio ------------------------- */}
      <section className="mt-8 rounded-card border border-slate-200 bg-white p-6">
        <h2 className="font-semibold text-sea-950">{dict.reservation.details}</h2>
        <dl className="mt-4 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
          <Row label={dict.booking.steps.service} value={dict.services[booking.service].title} />
          {booking.tour && (
            <Row
              label={dict.booking.fields.tour}
              value={typedLocale === "es" ? booking.tour.title_es : booking.tour.title_en}
            />
          )}
          <Row
            label={dict.booking.fields.date}
            value={formatDate(booking.service_date, typedLocale)}
          />
          {booking.end_date && booking.end_date !== booking.service_date && (
            <Row
              label={dict.booking.fields.endDate}
              value={formatDate(booking.end_date, typedLocale)}
            />
          )}
          <Row
            label={dict.booking.fields.time}
            value={formatTime(booking.service_time, typedLocale)}
          />
          <Row label={dict.booking.fields.passengers} value={String(booking.passengers)} />
          {booking.vehicle && (
            <Row label={dict.booking.fields.vehicle} value={booking.vehicle.name} />
          )}
          {booking.pickup_location && (
            <Row label={dict.booking.fields.pickup} value={booking.pickup_location} />
          )}
          {booking.dropoff_location && (
            <Row label={dict.booking.fields.dropoff} value={booking.dropoff_location} />
          )}
          <Row label={dict.booking.fields.name} value={booking.customer_name} />
          <Row label={dict.booking.fields.phone} value={booking.customer_phone} />
        </dl>
      </section>

      {/* ----------------------------- Pago ----------------------------- */}
      {canUpload && (
        <section className="mt-6 rounded-card border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-sea-950">{dict.reservation.payment.title}</h2>

          <div className="mt-4 rounded-xl bg-sea-50 p-5">
            {due === null ? (
              <>
                <p className="font-semibold text-sea-900">
                  {dict.reservation.payment.amountPending}
                </p>
                <p className="mt-1 text-sm text-sea-800">
                  {dict.reservation.payment.amountPendingHelp}
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-sea-700">
                  {dict.reservation.payment.amount}
                </p>
                {/* En pesos siempre: la transferencia se hace a un banco
                    dominicano. En inglés se añade el equivalente en dólares
                    como referencia, no como monto a pagar. */}
                <p className="mt-1 text-3xl font-bold tracking-tight text-sea-950">
                  {formatDop(due)}
                </p>
                {typedLocale === "en" && (
                  <p className="mt-1 text-sm text-sea-800">
                    {dict.reservation.payment.approxUsd} {formatUsdApprox(due)}
                  </p>
                )}
                <p className="mt-1 text-xs text-sea-700">
                  {dict.reservation.payment.fullPayment}
                </p>
              </>
            )}
          </div>

          {/* Sin cuentas configuradas no se enseña ninguna: mejor mandar a
              WhatsApp que arriesgarse a que alguien transfiera a un número
              de cuenta de relleno. */}
          {accounts.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-6 text-center">
              <p className="text-sm text-slate-600">{dict.reservation.payment.noAccounts}</p>
              <a
                href={whatsappLink(whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1fb757]"
              >
                <WhatsAppIcon className="h-4 w-4" />
                {dict.reservation.whatsapp}
              </a>
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {accounts.map((account) => (
                <li
                  key={`${account.bank}-${account.accountNumber}`}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <p className="font-semibold text-sea-950">{account.bank}</p>
                  <dl className="mt-2 space-y-1.5 text-sm">
                    <AccountRow
                      label={dict.reservation.payment.accountNumber}
                      value={account.accountNumber}
                      copy={{
                        label: dict.reservation.payment.copy,
                        copied: dict.reservation.copied,
                      }}
                    />
                    <AccountRow
                      label={dict.reservation.payment.accountType}
                      value={account.accountType}
                    />
                    <AccountRow
                      label={dict.reservation.payment.holder}
                      value={account.holder}
                    />
                    {account.document && (
                      <AccountRow
                        label={dict.reservation.payment.document}
                        value={account.document}
                      />
                    )}
                  </dl>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-4 rounded-lg bg-sand-50 px-4 py-3 text-sm text-sand-900">
            {dict.reservation.payment.reference} <strong>{booking.code}</strong>
          </p>
        </section>
      )}

      {/* -------------------------- Comprobante -------------------------- */}
      {canUpload && (
        <section className="mt-6 rounded-card border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-sea-950">{dict.reservation.upload.title}</h2>
          <p className="mt-1 text-sm text-slate-600">{dict.reservation.upload.subtitle}</p>

          <PaymentProofForm
            code={booking.code}
            token={booking.access_token}
            dict={dict}
            hasProof={booking.payment_proof_path !== null}
          />
        </section>
      )}

      {/* ------------------------------ Ayuda ------------------------------ */}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a
          href={whatsappLink(whatsappMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1fb757]"
        >
          <WhatsAppIcon className="h-4 w-4" />
          {dict.reservation.whatsapp}
        </a>
        <Link href={path("home", typedLocale)} className="btn-secondary">
          {dict.booking.success.home}
        </Link>
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        <Link href={path("terms", typedLocale)} className="hover:underline">
          {dict.terms.title}
        </Link>
      </p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-2">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-medium text-slate-800">{value}</dd>
    </div>
  );
}

function AccountRow({
  label,
  value,
  copy,
}: {
  label: string;
  value: string;
  copy?: { label: string; copied: string };
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-slate-500">{label}</dt>
      <dd className="flex items-center gap-2 text-right font-medium text-slate-800">
        <span className="font-mono">{value}</span>
        {copy && <CopyButton value={value} label={copy.label} copiedLabel={copy.copied} />}
      </dd>
    </div>
  );
}
