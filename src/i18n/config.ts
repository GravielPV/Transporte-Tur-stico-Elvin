export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "es";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/**
 * Rutas amigables por idioma. Internamente todas las páginas viven en
 * segmentos en inglés (`/es/fleet`); `next.config.ts` reescribe la versión
 * en español (`/es/flota`) hacia ellas, así cada idioma tiene URLs propias
 * sin duplicar archivos.
 */
export const routes = {
  home: { es: "", en: "" },
  tours: { es: "tours", en: "tours" },
  fleet: { es: "flota", en: "fleet" },
  rates: { es: "tarifas", en: "rates" },
  booking: { es: "reservar", en: "booking" },
  /**
   * Página privada de una reserva: `/es/reserva/TE-XXXXXX?t=<token>`. Está en
   * esta tabla para que el conmutador de idioma sepa traducir la URL, pero
   * queda fuera del sitemap (ver `SITEMAP_EXCLUDE` en src/app/sitemap.ts):
   * `/es/reserva` sin código no es una página.
   */
  reservation: { es: "reserva", en: "reservation" },
  contact: { es: "contacto", en: "contact" },
  terms: { es: "terminos", en: "terms" },
} as const;

export type RouteKey = keyof typeof routes;

/** Construye un href localizado: path("fleet", "es") -> "/es/flota" */
export function path(key: RouteKey, locale: Locale, suffix = ""): string {
  const segment = routes[key][locale];
  const base = segment ? `/${locale}/${segment}` : `/${locale}`;
  return suffix ? `${base}/${suffix}` : base;
}

/**
 * Bloque `alternates` de Next para una página: canonical + hreflang de cada
 * idioma. Sin esto, Google trata /es/flota y /en/fleet como páginas rivales en
 * lugar de como traducciones de la misma.
 */
export function alternatesFor(key: RouteKey, locale: Locale) {
  return {
    canonical: path(key, locale),
    languages: {
      ...Object.fromEntries(locales.map((other) => [other, path(key, other)])),
      "x-default": path(key, defaultLocale),
    },
  };
}

/** Equivalente de la ruta actual en el otro idioma (para el selector). */
export function alternatePath(pathname: string, target: Locale): string {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0) return `/${target}`;
  const [, ...rest] = parts;
  if (rest.length === 0) return `/${target}`;

  const current = rest[0];
  const key = (Object.keys(routes) as RouteKey[]).find((k) =>
    Object.values(routes[k]).includes(current as never),
  );
  const mapped = key ? routes[key][target] : current;
  return `/${[target, mapped, ...rest.slice(1)].filter(Boolean).join("/")}`;
}
