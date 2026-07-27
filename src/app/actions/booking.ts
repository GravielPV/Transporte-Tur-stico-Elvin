"use server";

import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkAvailability } from "@/lib/availability";
import { generateBookingCode } from "@/lib/format";
import { isISODate } from "@/lib/dates";
import { site } from "@/config/site";
import type { Tour, Vehicle } from "@/lib/types";

const schema = z.object({
  service: z.enum(["transfer", "tour", "daily_rental"]),
  vehicleId: z.string().uuid().nullable().optional(),
  tourId: z.string().uuid().nullable().optional(),
  date: z.string().refine(isISODate, "invalid_date"),
  endDate: z.string().refine(isISODate).nullable().optional(),
  time: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .nullable()
    .optional(),
  passengers: z.coerce.number().int().min(1).max(60),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(7).max(40),
  pickup: z.string().trim().max(200).optional(),
  dropoff: z.string().trim().max(200).optional(),
  flight: z.string().trim().max(20).optional(),
  notes: z.string().trim().max(1000).optional(),
  locale: z.enum(["es", "en"]).default("es"),
  /** Campo trampa: los bots lo rellenan, las personas no lo ven. */
  website: z.string().max(0).optional(),
});

export type BookingInput = z.input<typeof schema>;

export type BookingResult =
  /** `token` abre el enlace privado de la reserva, donde el cliente paga. */
  | { ok: true; code: string; token: string }
  | { ok: false; error: "validation" | "unavailable" | "lead_time" | "capacity" | "server" };

/**
 * Crea una solicitud de reserva en estado `pending`.
 *
 * La disponibilidad se vuelve a comprobar aquí, no solo en el calendario: entre
 * que el cliente abre el formulario y lo envía, otra persona puede haber
 * reservado el mismo vehículo.
 */
export async function createBooking(input: BookingInput): Promise<BookingResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    console.error("[booking] validación", parsed.error.flatten().fieldErrors);
    return { ok: false, error: "validation" };
  }

  const data = parsed.data;
  if (data.website) return { ok: false, error: "validation" }; // bot

  const endDate = data.service === "daily_rental" ? (data.endDate ?? data.date) : null;
  if (endDate && endDate < data.date) return { ok: false, error: "validation" };

  try {
    const availability = await checkAvailability({
      service: data.service,
      vehicleId: data.vehicleId ?? null,
      from: data.date,
      to: endDate ?? data.date,
      passengers: data.passengers,
    });

    if (!availability.available) {
      if (availability.reason === "lead_time") return { ok: false, error: "lead_time" };
      if (availability.reason === "capacity") return { ok: false, error: "capacity" };
      return { ok: false, error: "unavailable" };
    }

    const supabase = createAdminClient();
    const quotedPrice = await estimatePrice(data, endDate);

    // La fecha se guarda un plazo limitado: si no llega el comprobante, el
    // apartado vence y el día vuelve a estar disponible para otro cliente.
    const holdExpiresAt = new Date(
      Date.now() + site.payment.holdHours * 60 * 60 * 1000,
    ).toISOString();

    // El código es aleatorio y único; ante una colisión, reintentamos.
    for (let attempt = 0; attempt < 3; attempt++) {
      const code = generateBookingCode();
      const { data: created, error } = await supabase
        .from("bookings")
        .insert({
          code,
          hold_expires_at: holdExpiresAt,
          service: data.service,
          status: "pending",
          customer_name: data.name,
          customer_email: data.email,
          customer_phone: data.phone,
          service_date: data.date,
          end_date: endDate,
          service_time: data.time ? `${data.time}:00` : null,
          passengers: data.passengers,
          vehicle_id: data.vehicleId ?? null,
          tour_id: data.tourId ?? null,
          pickup_location: data.pickup || null,
          dropoff_location: data.dropoff || null,
          flight_number: data.flight || null,
          notes: data.notes || null,
          quoted_price: quotedPrice,
          locale: data.locale,
        })
        // El token lo genera la base de datos; hay que leerlo de vuelta para
        // poder mandar al cliente a su página de pago.
        .select("access_token")
        .single<{ access_token: string }>();

      if (!error && created) return { ok: true, code, token: created.access_token };
      if (error && error.code !== "23505") throw error; // 23505 = unique_violation
    }

    return { ok: false, error: "server" };
  } catch (error) {
    console.error("[booking] createBooking", error);
    return { ok: false, error: "server" };
  }
}

/** Precio orientativo. El monto final lo confirma el operador por WhatsApp. */
async function estimatePrice(
  data: z.output<typeof schema>,
  endDate: string | null,
): Promise<number | null> {
  const supabase = createAdminClient();

  if (data.service === "tour" && data.tourId) {
    const { data: tour } = await supabase
      .from("tours")
      .select("price_per_person")
      .eq("id", data.tourId)
      .maybeSingle<Pick<Tour, "price_per_person">>();

    if (!tour?.price_per_person) return null;
    return Number(tour.price_per_person) * data.passengers;
  }

  if (!data.vehicleId) return null;

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("daily_rate, transfer_base_rate")
    .eq("id", data.vehicleId)
    .maybeSingle<Pick<Vehicle, "daily_rate" | "transfer_base_rate">>();

  if (!vehicle) return null;

  if (data.service === "transfer") {
    return vehicle.transfer_base_rate ? Number(vehicle.transfer_base_rate) : null;
  }

  if (!vehicle.daily_rate) return null;
  const days =
    endDate === null
      ? 1
      : Math.round(
          (Date.parse(`${endDate}T00:00:00Z`) - Date.parse(`${data.date}T00:00:00Z`)) /
            86_400_000,
        ) + 1;

  return Number(vehicle.daily_rate) * Math.max(days, 1);
}
