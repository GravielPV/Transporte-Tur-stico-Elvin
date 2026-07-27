"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { dateRange, isISODate } from "@/lib/dates";
import type { BookingStatus } from "@/lib/types";

/**
 * Acciones del panel. Todas usan el cliente con clave anónima + cookies de
 * sesión: si el usuario no ha iniciado sesión, RLS rechaza la escritura.
 * `requireUser` da además un mensaje claro en vez de un error de base de datos.
 */
async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  return supabase;
}

function text(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value.trim() : "";
}

function numberOrNull(value: FormDataEntryValue | null): number | null {
  const raw = text(value);
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

function listFromLines(value: FormDataEntryValue | null): string[] {
  return text(value)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function slugify(value: string): string {
  return value
    .normalize("NFD") // separa los acentos de la letra base
    .replace(/[^\x20-\x7E]/g, "") // y los descarta junto con cualquier otro no-ASCII
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

/**
 * Vuelve a la página desde la que se envió el formulario con un aviso.
 *
 * Sin esto, un fallo de base de datos solo aparecía en los logs del servidor:
 * el cliente pulsaba «Guardar», no pasaba nada visible y se quedaba sin saber
 * si el cambio se aplicó.
 *
 * `redirect()` lanza una excepción por diseño, así que se llama siempre fuera
 * de un try/catch.
 */
function backWithFlash(formData: FormData, fallback: string, flash: string): never {
  const raw = text(formData.get("redirect_to")) || fallback;
  // Solo rutas internas del panel: un `redirect_to` manipulado no puede
  // mandar a nadie fuera del sitio.
  const safe = raw.startsWith("/admin") ? raw : fallback;
  const url = new URL(safe, "http://local");
  url.searchParams.delete("flash");
  url.searchParams.set("flash", flash);
  redirect(`${url.pathname}${url.search}`);
}

/* ------------------------------ Reservas ------------------------------ */

const statuses: BookingStatus[] = ["pending", "confirmed", "cancelled", "completed"];

export async function updateBookingStatus(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  const status = text(formData.get("status")) as BookingStatus;

  if (!id || !statuses.includes(status)) backWithFlash(formData, "/admin/bookings", "error");

  const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
  if (error) console.error("[admin] updateBookingStatus", error);

  revalidatePath("/admin", "layout");
  backWithFlash(formData, "/admin/bookings", error ? "error" : `status_${status}`);
}

export async function updateBookingDetails(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  if (!id) backWithFlash(formData, "/admin/bookings", "error");

  const { error } = await supabase
    .from("bookings")
    .update({
      admin_notes: text(formData.get("admin_notes")) || null,
      quoted_price: numberOrNull(formData.get("quoted_price")),
    })
    .eq("id", id);

  if (error) console.error("[admin] updateBookingDetails", error);

  revalidatePath("/admin", "layout");
  backWithFlash(formData, "/admin/bookings", error ? "error" : "saved");
}

export async function assignVehicle(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  const vehicleId = text(formData.get("vehicle_id"));
  if (!id) backWithFlash(formData, "/admin/bookings", "error");

  const { error } = await supabase
    .from("bookings")
    .update({ vehicle_id: vehicleId || null })
    .eq("id", id);

  if (error) console.error("[admin] assignVehicle", error);

  revalidatePath("/admin", "layout");
  backWithFlash(formData, "/admin/bookings", error ? "error" : "assigned");
}

/* --------------------------------- Pagos --------------------------------- */

/**
 * Da el pago por bueno y confirma la reserva en un solo paso.
 *
 * Son dos cosas que en la práctica siempre van juntas: si el comprobante
 * cuadra, la reserva queda confirmada. Separarlas obligaba a pulsar dos
 * botones y dejaba el hueco de un pago verificado con la reserva aún
 * pendiente.
 */
export async function verifyPayment(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  if (!id) backWithFlash(formData, "/admin/bookings", "error");

  const { error } = await supabase
    .from("bookings")
    .update({
      payment_status: "verified",
      status: "confirmed",
      amount_paid: numberOrNull(formData.get("amount_paid")),
      payment_reference: text(formData.get("payment_reference")) || null,
      payment_note: null,
      // Pagada y confirmada: el apartado deja de tener sentido.
      hold_expires_at: null,
    })
    .eq("id", id);

  if (error) console.error("[admin] verifyPayment", error);

  revalidatePath("/admin", "layout");
  backWithFlash(formData, "/admin/bookings", error ? "error" : "payment_verified");
}

/** Rechaza el comprobante. El motivo lo ve el cliente en su página. */
export async function rejectPayment(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  const note = text(formData.get("payment_note"));
  if (!id) backWithFlash(formData, "/admin/bookings", "error");

  const { error } = await supabase
    .from("bookings")
    .update({
      payment_status: "rejected",
      payment_note: note || null,
    })
    .eq("id", id);

  if (error) console.error("[admin] rejectPayment", error);

  revalidatePath("/admin", "layout");
  backWithFlash(formData, "/admin/bookings", error ? "error" : "payment_rejected");
}

/**
 * Amplía el plazo del apartado. Sirve para el cliente que avisa de que
 * transfiere mañana y no se merece perder la fecha por unas horas.
 */
export async function extendHold(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  const hours = Number(text(formData.get("hours")) || 24);
  if (!id || !Number.isFinite(hours) || hours <= 0) {
    backWithFlash(formData, "/admin/bookings", "error");
  }

  const { error } = await supabase
    .from("bookings")
    .update({ hold_expires_at: new Date(Date.now() + hours * 3_600_000).toISOString() })
    .eq("id", id);

  if (error) console.error("[admin] extendHold", error);

  revalidatePath("/admin", "layout");
  backWithFlash(formData, "/admin/bookings", error ? "error" : "hold_extended");
}

/* ------------------------------ Vehículos ------------------------------ */

export async function saveVehicle(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  const name = text(formData.get("name"));
  if (!name) backWithFlash(formData, "/admin/vehicles", "error");

  const payload = {
    name,
    slug: text(formData.get("slug")) || slugify(name),
    category: text(formData.get("category")) || "suv",
    capacity: Number(text(formData.get("capacity")) || 4),
    luggage: Number(text(formData.get("luggage")) || 2),
    description_es: text(formData.get("description_es")),
    description_en: text(formData.get("description_en")),
    image_url: text(formData.get("image_url")) || null,
    daily_rate: numberOrNull(formData.get("daily_rate")),
    transfer_base_rate: numberOrNull(formData.get("transfer_base_rate")),
    active: formData.get("active") === "on",
    sort_order: Number(text(formData.get("sort_order")) || 0),
  };

  const { error } = id
    ? await supabase.from("vehicles").update(payload).eq("id", id)
    : await supabase.from("vehicles").insert(payload);

  if (error) console.error("[admin] saveVehicle", error);

  revalidatePath("/admin/vehicles");
  revalidatePath("/es/flota");
  revalidatePath("/en/fleet");
  backWithFlash(formData, "/admin/vehicles", error ? "error" : "saved");
}

export async function deleteVehicle(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  if (!id) backWithFlash(formData, "/admin/vehicles", "error");

  // Baja lógica: si el vehículo tiene reservas históricas, borrarlo las dejaría
  // huérfanas. Desactivarlo lo saca del sitio público y conserva el historial.
  const { error } = await supabase.from("vehicles").update({ active: false }).eq("id", id);
  if (error) console.error("[admin] deleteVehicle", error);

  revalidatePath("/admin/vehicles");
  revalidatePath("/es/flota");
  revalidatePath("/en/fleet");
  backWithFlash(formData, "/admin/vehicles", error ? "error" : "deactivated");
}

/* ------------------------------ Excursiones ------------------------------ */

export async function saveTour(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  const titleEs = text(formData.get("title_es"));
  if (!titleEs) backWithFlash(formData, "/admin/tours", "error");

  const payload = {
    title_es: titleEs,
    title_en: text(formData.get("title_en")) || titleEs,
    slug: text(formData.get("slug")) || slugify(titleEs),
    summary_es: text(formData.get("summary_es")),
    summary_en: text(formData.get("summary_en")),
    description_es: text(formData.get("description_es")),
    description_en: text(formData.get("description_en")),
    includes_es: listFromLines(formData.get("includes_es")),
    includes_en: listFromLines(formData.get("includes_en")),
    location: text(formData.get("location")) || null,
    duration_hours: numberOrNull(formData.get("duration_hours")),
    price_per_person: numberOrNull(formData.get("price_per_person")),
    min_people: Number(text(formData.get("min_people")) || 1),
    image_url: text(formData.get("image_url")) || null,
    active: formData.get("active") === "on",
    sort_order: Number(text(formData.get("sort_order")) || 0),
  };

  const { error } = id
    ? await supabase.from("tours").update(payload).eq("id", id)
    : await supabase.from("tours").insert(payload);

  if (error) console.error("[admin] saveTour", error);

  revalidatePath("/admin/tours");
  revalidatePath("/es/tours");
  revalidatePath("/en/tours");
  backWithFlash(formData, "/admin/tours", error ? "error" : "saved");
}

export async function deleteTour(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  if (!id) backWithFlash(formData, "/admin/tours", "error");

  const { error } = await supabase.from("tours").update({ active: false }).eq("id", id);
  if (error) console.error("[admin] deleteTour", error);

  revalidatePath("/admin/tours");
  revalidatePath("/es/tours");
  revalidatePath("/en/tours");
  backWithFlash(formData, "/admin/tours", error ? "error" : "deactivated");
}

/* --------------------------- Tarifas de traslado --------------------------- */

export async function saveRoute(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  const origin = text(formData.get("origin"));
  const destination = text(formData.get("destination"));
  if (!origin || !destination) backWithFlash(formData, "/admin/rates", "error");

  const payload = {
    origin,
    destination,
    slug: text(formData.get("slug")) || slugify(`${origin}-${destination}`),
    distance_km: numberOrNull(formData.get("distance_km")),
    duration_minutes: numberOrNull(formData.get("duration_minutes")),
    price_sedan: numberOrNull(formData.get("price_sedan")),
    price_suv: numberOrNull(formData.get("price_suv")),
    price_minivan: numberOrNull(formData.get("price_minivan")),
    price_bus: numberOrNull(formData.get("price_bus")),
    note_es: text(formData.get("note_es")) || null,
    note_en: text(formData.get("note_en")) || null,
    featured: formData.get("featured") === "on",
    active: formData.get("active") === "on",
    sort_order: Number(text(formData.get("sort_order")) || 0),
  };

  const { error } = id
    ? await supabase.from("transfer_routes").update(payload).eq("id", id)
    : await supabase.from("transfer_routes").insert(payload);

  if (error) console.error("[admin] saveRoute", error);

  revalidatePath("/admin/rates");
  revalidatePath("/es/tarifas");
  revalidatePath("/en/rates");
  revalidatePath("/es");
  revalidatePath("/en");
  backWithFlash(formData, "/admin/rates", error ? "error" : "saved");
}

export async function deleteRoute(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  if (!id) backWithFlash(formData, "/admin/rates", "error");

  // Las rutas no cuelgan de ninguna reserva, así que aquí sí se borra de
  // verdad: una tarifa retirada no aporta historial.
  const { error } = await supabase.from("transfer_routes").delete().eq("id", id);
  if (error) console.error("[admin] deleteRoute", error);

  revalidatePath("/admin/rates");
  revalidatePath("/es/tarifas");
  revalidatePath("/en/rates");
  backWithFlash(formData, "/admin/rates", error ? "error" : "deleted");
}

/* --------------------------- Días bloqueados --------------------------- */

const blockSchema = z.object({
  from: z.string().refine(isISODate),
  to: z.string().refine(isISODate),
  vehicleId: z.string().uuid().nullable(),
  reason: z.string().max(200),
});

export async function blockDates(formData: FormData) {
  const supabase = await requireUser();

  const from = text(formData.get("from"));
  const parsed = blockSchema.safeParse({
    from,
    to: text(formData.get("to")) || from,
    vehicleId: text(formData.get("vehicle_id")) || null,
    reason: text(formData.get("reason")),
  });

  if (!parsed.success) backWithFlash(formData, "/admin/calendar", "error");
  const { to, vehicleId, reason } = parsed.data;
  if (to < parsed.data.from) backWithFlash(formData, "/admin/calendar", "error");

  // Los índices únicos de `blocked_dates` son parciales (global vs. vehículo),
  // así que ON CONFLICT no puede inferirlos: filtramos los días ya bloqueados a
  // mano para que un duplicado no tumbe el resto del rango.
  const days = dateRange(parsed.data.from, to);
  const existingQuery = supabase
    .from("blocked_dates")
    .select("date")
    .gte("date", parsed.data.from)
    .lte("date", to);

  const { data: existing } = vehicleId
    ? await existingQuery.eq("vehicle_id", vehicleId)
    : await existingQuery.is("vehicle_id", null);

  const already = new Set((existing ?? []).map((row) => row.date));
  const rows = days
    .filter((date) => !already.has(date))
    .map((date) => ({ date, vehicle_id: vehicleId, reason }));

  if (rows.length === 0) backWithFlash(formData, "/admin/calendar", "already_blocked");

  const { error } = await supabase.from("blocked_dates").insert(rows);
  if (error) console.error("[admin] blockDates", error);

  revalidatePath("/admin/calendar");
  backWithFlash(formData, "/admin/calendar", error ? "error" : "blocked");
}

export async function unblockDate(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  if (!id) backWithFlash(formData, "/admin/calendar", "error");

  const { error } = await supabase.from("blocked_dates").delete().eq("id", id);
  if (error) console.error("[admin] unblockDate", error);

  revalidatePath("/admin/calendar");
  backWithFlash(formData, "/admin/calendar", error ? "error" : "unblocked");
}

/* ------------------------------- Sesión ------------------------------- */

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
