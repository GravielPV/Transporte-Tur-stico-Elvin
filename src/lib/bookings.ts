import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { site } from "@/config/site";
import type { BookingWithRelations } from "@/lib/types";

/**
 * Acceso del cliente a SU reserva.
 *
 * La tabla `bookings` no tiene ninguna policy para usuarios anónimos, así que
 * nada de esto se puede leer desde el navegador. Se sirve desde el servidor
 * con la clave `service_role` y solo después de comprobar código + token: el
 * código (TE-8F3K2Q) se dicta por teléfono y no vale como secreto, el token
 * sí.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CODE = /^[A-Z]{2}-[A-Z0-9]{6}$/;

const RELATIONS =
  "*, vehicle:vehicles(id, name, capacity), tour:tours(id, title_es, title_en)";

export async function getBookingByToken(
  code: string,
  token: string,
): Promise<BookingWithRelations | null> {
  // Se validan los formatos antes de consultar: así una cadena rara no llega
  // nunca a la base de datos y un token mal formado no gasta una consulta.
  if (!CODE.test(code) || !UUID.test(token)) return null;

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("bookings")
      .select(RELATIONS)
      .eq("code", code)
      .eq("access_token", token)
      .maybeSingle();

    if (error) throw error;
    return (data as unknown as BookingWithRelations) ?? null;
  } catch (error) {
    console.error("[bookings] getBookingByToken", error);
    return null;
  }
}

/**
 * Lo que el cliente tiene que transferir.
 *
 * Devuelve `null` cuando todavía no hay precio (por ejemplo un traslado sin
 * ruta tarifada): en ese caso la página pide el monto por WhatsApp en lugar de
 * inventarse una cifra.
 */
export function amountDue(quotedPrice: number | null): number | null {
  if (quotedPrice === null || quotedPrice <= 0) return null;
  const due = (Number(quotedPrice) * site.payment.percentDue) / 100;
  return Math.round(due * 100) / 100;
}

/** Enlace privado de una reserva, para pegar en WhatsApp. */
export function bookingUrl(
  code: string,
  token: string,
  locale: string,
  base = site.url,
): string {
  const segment = locale === "es" ? "reserva" : "reservation";
  return `${base}/${locale}/${segment}/${code}?t=${token}`;
}
