import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/dates";
import { applyBookingFilters, parseFilters } from "@/lib/booking-filters";
import { SERVICE_LABEL, STATUS_LABEL } from "@/lib/labels";
import type { BookingWithRelations } from "@/lib/types";

/**
 * Exporta a CSV las reservas que cumplen los filtros de la lista — los mismos
 * que ve el cliente en pantalla, porque comparten `applyBookingFilters`.
 *
 * Sirve para llevar las reservas a Excel o al contable sin tener que copiarlas
 * a mano.
 */

const COLUMNS = [
  "Código",
  "Estado",
  "Servicio",
  "Fecha",
  "Fecha fin",
  "Hora",
  "Cliente",
  "Teléfono",
  "Correo",
  "Pasajeros",
  "Vehículo",
  "Excursión",
  "Recogida",
  "Destino",
  "Vuelo",
  "Precio",
  "Comentario del cliente",
  "Notas internas",
  "Solicitada",
];

/** Escapa un campo según RFC 4180: comillas dobladas y campo entrecomillado. */
function cell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const text = String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export async function GET(request: NextRequest) {
  const supabase = await createClient();

  // El middleware ya protege /admin, pero un route handler que devuelve datos
  // de clientes comprueba la sesión por su cuenta antes de leer nada.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new NextResponse("No autorizado", { status: 401 });

  const searchParams = request.nextUrl.searchParams;
  const filters = parseFilters({
    filter: searchParams.get("filter") ?? undefined,
    q: searchParams.get("q") ?? undefined,
    service: searchParams.get("service") ?? undefined,
    from: searchParams.get("from") ?? undefined,
    to: searchParams.get("to") ?? undefined,
  });

  const { data, error } = await applyBookingFilters(
    supabase
      .from("bookings")
      .select("*, vehicle:vehicles(id, name, capacity), tour:tours(id, title_es, title_en)"),
    filters,
    todayISO(),
  )
    .order("service_date", { ascending: true })
    .limit(5000);

  if (error) {
    console.error("[admin] export", error);
    return new NextResponse("No se pudo generar el archivo", { status: 500 });
  }

  const rows = (data ?? []) as unknown as BookingWithRelations[];

  const lines = [
    COLUMNS.join(","),
    ...rows.map((booking) =>
      [
        booking.code,
        STATUS_LABEL[booking.status],
        SERVICE_LABEL[booking.service],
        booking.service_date,
        booking.end_date,
        booking.service_time,
        booking.customer_name,
        booking.customer_phone,
        booking.customer_email,
        booking.passengers,
        booking.vehicle?.name,
        booking.tour?.title_es,
        booking.pickup_location,
        booking.dropoff_location,
        booking.flight_number,
        booking.quoted_price,
        booking.notes,
        booking.admin_notes,
        booking.created_at.slice(0, 10),
      ]
        .map(cell)
        .join(","),
    ),
  ];

  // El BOM hace que Excel abra el archivo en UTF-8; sin él, los acentos y la
  // ñ salen rotos.
  const csv = `﻿${lines.join("\r\n")}\r\n`;

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="reservas-${todayISO()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
