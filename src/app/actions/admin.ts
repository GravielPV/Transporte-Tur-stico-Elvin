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

/* ------------------------------ Reservas ------------------------------ */

const statuses: BookingStatus[] = ["pending", "confirmed", "cancelled", "completed"];

export async function updateBookingStatus(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  const status = text(formData.get("status")) as BookingStatus;

  if (!id || !statuses.includes(status)) return;

  const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
  if (error) console.error("[admin] updateBookingStatus", error);

  revalidatePath("/admin");
}

export async function updateBookingDetails(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  if (!id) return;

  const { error } = await supabase
    .from("bookings")
    .update({
      admin_notes: text(formData.get("admin_notes")) || null,
      quoted_price: numberOrNull(formData.get("quoted_price")),
    })
    .eq("id", id);

  if (error) console.error("[admin] updateBookingDetails", error);
  revalidatePath("/admin");
}

export async function assignVehicle(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  const vehicleId = text(formData.get("vehicle_id"));
  if (!id) return;

  const { error } = await supabase
    .from("bookings")
    .update({ vehicle_id: vehicleId || null })
    .eq("id", id);

  if (error) console.error("[admin] assignVehicle", error);
  revalidatePath("/admin");
}

/* ------------------------------ Vehículos ------------------------------ */

export async function saveVehicle(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  const name = text(formData.get("name"));
  if (!name) return;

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
}

export async function deleteVehicle(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  if (!id) return;

  // Baja lógica: si el vehículo tiene reservas históricas, borrarlo las dejaría
  // huérfanas. Desactivarlo lo saca del sitio público y conserva el historial.
  const { error } = await supabase.from("vehicles").update({ active: false }).eq("id", id);
  if (error) console.error("[admin] deleteVehicle", error);

  revalidatePath("/admin/vehicles");
}

/* ------------------------------ Excursiones ------------------------------ */

export async function saveTour(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  const titleEs = text(formData.get("title_es"));
  if (!titleEs) return;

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
}

export async function deleteTour(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  if (!id) return;

  const { error } = await supabase.from("tours").update({ active: false }).eq("id", id);
  if (error) console.error("[admin] deleteTour", error);

  revalidatePath("/admin/tours");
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

  if (!parsed.success) return;
  const { to, vehicleId, reason } = parsed.data;
  if (to < parsed.data.from) return;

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

  if (rows.length === 0) return;

  const { error } = await supabase.from("blocked_dates").insert(rows);
  if (error) console.error("[admin] blockDates", error);

  revalidatePath("/admin/calendar");
}

export async function unblockDate(formData: FormData) {
  const supabase = await requireUser();
  const id = text(formData.get("id"));
  if (!id) return;

  const { error } = await supabase.from("blocked_dates").delete().eq("id", id);
  if (error) console.error("[admin] unblockDate", error);

  revalidatePath("/admin/calendar");
}

/* ------------------------------- Sesión ------------------------------- */

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
