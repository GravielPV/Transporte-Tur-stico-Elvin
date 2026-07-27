import Link from "next/link";
import type { BookingStatus, PaymentStatus, ServiceType } from "@/lib/types";

export { CATEGORY_LABEL, PAYMENT_LABEL, SERVICE_LABEL, STATUS_LABEL } from "@/lib/labels";

/* --------------------------------------------------------------------------
   Colores de estado, en un solo sitio.

   Los cuatro están validados para daltonismo (ver `charts.tsx`): el
   «completada» no es gris, porque un gris al lado de un ámbar y un verde
   desaparece para quien no distingue esos tonos.
   -------------------------------------------------------------------------- */

export const STATUS_BADGE: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-900",
  confirmed: "bg-emerald-100 text-emerald-900",
  cancelled: "bg-red-100 text-red-800",
  completed: "bg-sea-100 text-sea-800",
};

export const PAYMENT_BADGE: Record<PaymentStatus, string> = {
  unpaid: "bg-slate-200 text-slate-700",
  proof_submitted: "bg-sand-100 text-sand-900",
  verified: "bg-emerald-100 text-emerald-900",
  rejected: "bg-red-100 text-red-800",
};

export const SERVICE_BADGE: Record<ServiceType, string> = {
  transfer: "bg-sea-50 text-sea-700",
  tour: "bg-leaf-100 text-leaf-800",
  daily_rental: "bg-sand-100 text-sand-800",
};

/* -------------------------------------------------------------------------- */

/**
 * Cifra grande con su etiqueta. `delta` es la variación contra el periodo
 * anterior: se muestra con signo y color, pero también con la palabra, para
 * que no dependa solo del color.
 */
export function StatCard({
  label,
  value,
  hint,
  delta,
  href,
  tone = "neutral",
}: {
  label: string;
  value: string;
  hint?: string;
  delta?: { value: number; suffix?: string };
  href?: string;
  tone?: "neutral" | "attention";
}) {
  const body = (
    <>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p
        className={`mt-2 text-3xl font-bold tabular-nums ${
          tone === "attention" ? "text-amber-700" : "text-sea-950"
        }`}
      >
        {value}
      </p>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        {delta !== undefined && delta.value !== 0 && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
              delta.value > 0 ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"
            }`}
          >
            {delta.value > 0 ? "▲" : "▼"} {Math.abs(delta.value)}
            {delta.suffix ?? ""}
          </span>
        )}
        {hint && <span className="text-slate-400">{hint}</span>}
      </div>
    </>
  );

  const className =
    "block rounded-card border border-slate-200 bg-white p-5 transition-shadow" +
    (href ? " hover:border-sea-300 hover:shadow-sm" : "");

  return href ? (
    <Link href={href} className={className}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

export function SectionCard({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-card border border-slate-200 bg-white">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <h2 className="font-semibold text-sea-950">{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}

/* --------------------------------------------------------------------------
   Aviso de resultado.

   Las server actions redirigen con `?flash=<clave>` y esta banda traduce la
   clave. Antes, un fallo de escritura solo se veía en los logs del servidor y
   el cliente se quedaba mirando un formulario que aparentemente no hizo nada.
   -------------------------------------------------------------------------- */

const FLASH_MESSAGE: Record<string, string> = {
  saved: "Cambios guardados.",
  assigned: "Vehículo asignado.",
  deactivated: "Desactivado. Ya no aparece en el sitio.",
  deleted: "Eliminado.",
  blocked: "Fechas bloqueadas.",
  unblocked: "Fecha desbloqueada.",
  already_blocked: "Esas fechas ya estaban bloqueadas.",
  status_confirmed: "Reserva confirmada.",
  status_cancelled: "Reserva cancelada.",
  status_completed: "Reserva marcada como completada.",
  status_pending: "Reserva devuelta a pendiente.",
  payment_verified: "Pago verificado. La reserva queda confirmada.",
  payment_rejected: "Comprobante rechazado. El cliente ve el motivo en su página.",
  hold_extended: "Apartado ampliado.",
  error: "No se pudo guardar. Revisa los datos e inténtalo de nuevo.",
};

export function FlashBanner({ flash }: { flash?: string }) {
  if (!flash) return null;
  const message = FLASH_MESSAGE[flash];
  if (!message) return null;

  const isError = flash === "error";
  const isWarning = flash === "already_blocked";

  return (
    <p
      role="status"
      className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
        isError
          ? "border-red-200 bg-red-50 text-red-800"
          : isWarning
            ? "border-amber-200 bg-amber-50 text-amber-900"
            : "border-emerald-200 bg-emerald-50 text-emerald-900"
      }`}
    >
      {message}
    </p>
  );
}

export function EmptyRow({ children }: { children: React.ReactNode }) {
  return <p className="px-5 py-10 text-center text-sm text-slate-500">{children}</p>;
}
