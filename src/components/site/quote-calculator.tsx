"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { path, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { formatMoney } from "@/lib/format";
import { site, whatsappLink } from "@/config/site";
import {
  VEHICLE_CATEGORIES,
  routePrice,
  type TransferRoute,
  type VehicleCategory,
} from "@/lib/types";
import { ArrowRightIcon, ClockIcon, UsersIcon, WhatsAppIcon } from "@/components/icons";

/**
 * Cotizador instantáneo de traslados.
 *
 * Es la respuesta a la primera pregunta de cualquier turista —«¿cuánto me
 * cuesta del aeropuerto al hotel?»— sin tener que rellenar el formulario
 * entero ni escribir por WhatsApp. Al reservar, arrastra el origen y el
 * destino ya rellenos.
 */

/** Plazas orientativas de cada categoría, para el selector. */
const SEATS: Record<VehicleCategory, number> = {
  sedan: 3,
  suv: 6,
  minivan: 12,
  bus: 30,
};

export function QuoteCalculator({
  routes,
  locale,
  dict,
}: {
  routes: TransferRoute[];
  locale: Locale;
  dict: Dictionary;
}) {
  const [routeId, setRouteId] = useState(routes[0]?.id ?? "");
  const [category, setCategory] = useState<VehicleCategory>("suv");

  const route = useMemo(
    () => routes.find((item) => item.id === routeId) ?? null,
    [routes, routeId],
  );

  const price = route ? routePrice(route, category) : null;
  const note = route ? (locale === "es" ? route.note_es : route.note_en) : null;

  // Una ruta sin ningún precio publicado no es lo mismo que un vehículo que no
  // cubre esa ruta: decirle «prueba con otro» a quien no puede elegir ninguno
  // sería mandarlo a un callejón sin salida.
  const routeHasNoPrices =
    route !== null &&
    VEHICLE_CATEGORIES.every((option) => routePrice(route, option) === null);

  if (routes.length === 0) return null;

  const bookingHref = route
    ? `${path("booking", locale)}?service=transfer&pickup=${encodeURIComponent(
        route.origin,
      )}&dropoff=${encodeURIComponent(route.destination)}`
    : path("booking", locale);

  const whatsappMessage = route
    ? `${dict.contact.defaultMessage} ${route.origin} → ${route.destination}.`
    : dict.contact.defaultMessage;

  return (
    <div className="rounded-card border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold text-sea-950">{dict.rates.quote.title}</h2>
      <p className="mt-1.5 text-sm text-slate-600">{dict.rates.quote.subtitle}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="quote-route" className="field-label">
            {dict.rates.quote.route}
          </label>
          <select
            id="quote-route"
            className="field"
            value={routeId}
            onChange={(event) => setRouteId(event.target.value)}
          >
            {routes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.origin} → {item.destination}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="quote-vehicle" className="field-label">
            {dict.rates.quote.vehicle}
          </label>
          <select
            id="quote-vehicle"
            className="field"
            value={category}
            onChange={(event) => setCategory(event.target.value as VehicleCategory)}
          >
            {VEHICLE_CATEGORIES.map((option) => {
              const available = route ? routePrice(route, option) !== null : false;
              return (
                <option key={option} value={option} disabled={!available}>
                  {dict.fleet.categories[option]} · {dict.rates.quote.upTo} {SEATS[option]}{" "}
                  {dict.fleet.passengers}
                  {available ? "" : " — " + dict.rates.consult}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      <div className="mt-6 rounded-xl bg-sea-50 p-5">
        {price === null ? (
          <p className="text-sm text-sea-900">
            {routeHasNoPrices ? dict.rates.quote.noPrice : dict.rates.quote.unavailable}
          </p>
        ) : (
          <>
            <p className="text-sm font-medium text-sea-700">{dict.rates.quote.total}</p>
            <p className="mt-1 flex flex-wrap items-baseline gap-2">
              <span className="text-4xl font-bold tracking-tight text-sea-950">
                {formatMoney(price, locale)}
              </span>
              <span className="text-sm text-sea-700">{dict.rates.perVehicle}</span>
            </p>

            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-sea-800">
              <span className="inline-flex items-center gap-1.5">
                <UsersIcon className="h-4 w-4" />
                {dict.rates.quote.upTo} {SEATS[category]} {dict.fleet.passengers}
              </span>
              {route?.duration_minutes !== null && route?.duration_minutes !== undefined && (
                <span className="inline-flex items-center gap-1.5">
                  <ClockIcon className="h-4 w-4" />
                  {route.duration_minutes} {dict.rates.minutes}
                </span>
              )}
            </div>

            {note && <p className="mt-3 text-xs text-sea-700">{note}</p>}
          </>
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <Link href={bookingHref} className="btn-accent">
          {dict.rates.quote.cta}
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
        <a
          href={whatsappLink(whatsappMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1fb757]"
        >
          <WhatsAppIcon className="h-4 w-4" />
          {dict.rates.quote.whatsapp}
        </a>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        {dict.booking.estimateNote} {site.currencySymbol} = pesos dominicanos.
      </p>
    </div>
  );
}
