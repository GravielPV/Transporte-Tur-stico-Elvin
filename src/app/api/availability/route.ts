import { NextResponse, type NextRequest } from "next/server";
import { getUnavailableDates } from "@/lib/availability";
import type { ServiceType } from "@/lib/types";
import { isISODate, todayISO } from "@/lib/dates";

const SERVICES: ServiceType[] = ["transfer", "tour", "daily_rental"];

/**
 * Devuelve los días que el calendario debe pintar como no reservables.
 * GET /api/availability?service=transfer&vehicle=<uuid>&passengers=4&from=2026-08-01
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const service = params.get("service") ?? "transfer";

  if (!SERVICES.includes(service as ServiceType)) {
    return NextResponse.json({ error: "invalid_service" }, { status: 400 });
  }

  const from = params.get("from");
  const passengers = Number(params.get("passengers") ?? "1");

  try {
    const dates = await getUnavailableDates({
      service: service as ServiceType,
      vehicleId: params.get("vehicle") || null,
      passengers: Number.isFinite(passengers) && passengers > 0 ? passengers : 1,
      from: from && isISODate(from) ? from : todayISO(),
      days: 180,
    });

    return NextResponse.json(
      { dates },
      // Cache corto: la disponibilidad cambia con cada reserva.
      { headers: { "Cache-Control": "private, max-age=30" } },
    );
  } catch (error) {
    console.error("[api/availability]", error);
    return NextResponse.json({ dates: [], error: "server" }, { status: 500 });
  }
}
