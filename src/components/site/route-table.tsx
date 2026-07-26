"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { path, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { formatMoney } from "@/lib/format";
import { whatsappLink } from "@/config/site";
import { VEHICLE_CATEGORIES, routePrice, type TransferRoute } from "@/lib/types";
import { WhatsAppIcon } from "@/components/icons";

/**
 * Tabla de tarifas por ruta con buscador.
 *
 * En móvil la tabla se convierte en tarjetas: una tabla de seis columnas en
 * una pantalla de 360 px obliga a hacer zoom, y la mitad de los visitantes de
 * este sitio llegan desde el móvil.
 */
/**
 * Quita los acentos para comparar: quien escribe "samana" en el buscador
 * espera encontrar "Samaná". El rango son las marcas diacríticas que deja
 * `normalize("NFD")` al separarlas de su letra base.
 */
function normalize(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

export function RouteTable({
  routes,
  locale,
  dict,
}: {
  routes: TransferRoute[];
  locale: Locale;
  dict: Dictionary;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = normalize(query);
    if (!needle) return routes;
    return routes.filter((route) =>
      normalize(`${route.origin} ${route.destination}`).includes(needle),
    );
  }, [routes, query]);

  return (
    <div>
      <div className="max-w-sm">
        <label htmlFor="route-search" className="field-label">
          {dict.rates.searchLabel}
        </label>
        <input
          id="route-search"
          type="search"
          className="field"
          placeholder={dict.rates.searchPlaceholder}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-card border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
          <p className="text-slate-600">{dict.rates.noResults}</p>
          <a
            href={whatsappLink(dict.contact.defaultMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1fb757]"
          >
            <WhatsAppIcon className="h-4 w-4" />
            {dict.contact.writeUs}
          </a>
        </div>
      ) : (
        <>
          {/* Escritorio: tabla. El contenedor hace scroll por su cuenta para
              que la página nunca se desplace en horizontal. */}
          <div className="mt-6 hidden overflow-x-auto rounded-card border border-slate-200 md:block">
            <table className="w-full min-w-[48rem] border-collapse text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    {dict.rates.route}
                  </th>
                  {VEHICLE_CATEGORIES.map((category) => (
                    <th key={category} scope="col" className="px-4 py-3 text-right font-semibold">
                      {dict.fleet.categories[category]}
                    </th>
                  ))}
                  <th scope="col" className="px-5 py-3 text-right font-semibold">
                    {dict.rates.duration}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filtered.map((route) => (
                  <tr key={route.id} className="transition-colors hover:bg-sea-50/40">
                    <th scope="row" className="px-5 py-4 font-medium text-slate-900">
                      <Link
                        href={`${path("booking", locale)}?service=transfer&pickup=${encodeURIComponent(
                          route.origin,
                        )}&dropoff=${encodeURIComponent(route.destination)}`}
                        className="hover:text-sea-700 hover:underline"
                      >
                        {route.origin} → {route.destination}
                      </Link>
                      {(locale === "es" ? route.note_es : route.note_en) && (
                        <span className="mt-0.5 block text-xs font-normal text-slate-500">
                          {locale === "es" ? route.note_es : route.note_en}
                        </span>
                      )}
                    </th>
                    {VEHICLE_CATEGORIES.map((category) => {
                      const price = routePrice(route, category);
                      return (
                        <td
                          key={category}
                          className="whitespace-nowrap px-4 py-4 text-right tabular-nums"
                        >
                          {price === null ? (
                            <span className="text-slate-300">—</span>
                          ) : (
                            <span className="font-semibold text-sea-900">
                              {formatMoney(price, locale)}
                            </span>
                          )}
                        </td>
                      );
                    })}
                    <td className="whitespace-nowrap px-5 py-4 text-right text-slate-500">
                      {route.duration_minutes
                        ? `${route.duration_minutes} ${dict.rates.minutes}`
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Móvil: una tarjeta por ruta. */}
          <ul className="mt-6 space-y-4 md:hidden">
            {filtered.map((route) => (
              <li key={route.id} className="card p-5">
                <Link
                  href={`${path("booking", locale)}?service=transfer&pickup=${encodeURIComponent(
                    route.origin,
                  )}&dropoff=${encodeURIComponent(route.destination)}`}
                  className="font-semibold text-sea-950"
                >
                  {route.origin} → {route.destination}
                </Link>
                {route.duration_minutes && (
                  <p className="mt-1 text-xs text-slate-500">
                    {dict.rates.duration}: {route.duration_minutes} {dict.rates.minutes}
                  </p>
                )}
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-sm">
                  {VEHICLE_CATEGORIES.map((category) => {
                    const price = routePrice(route, category);
                    if (price === null) return null;
                    return (
                      <div key={category} className="flex items-baseline justify-between gap-2">
                        <dt className="text-slate-500">{dict.fleet.categories[category]}</dt>
                        <dd className="font-semibold tabular-nums text-sea-900">
                          {formatMoney(price, locale)}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
                {(locale === "es" ? route.note_es : route.note_en) && (
                  <p className="mt-3 text-xs text-slate-500">
                    {locale === "es" ? route.note_es : route.note_en}
                  </p>
                )}
              </li>
            ))}
          </ul>

          <p className="mt-4 text-sm text-slate-500">{dict.rates.transfersSubtitle}</p>
        </>
      )}
    </div>
  );
}
