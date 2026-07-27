import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { locales, routes, type RouteKey } from "@/i18n/config";
import { getTours } from "@/lib/queries";

/**
 * Rutas que no van al sitemap.
 *
 * `reservation` solo existe con un código detrás (`/es/reserva/TE-XXXXXX`) y
 * es privada: publicar `/es/reserva` daría un 404 a Google.
 */
const SITEMAP_EXCLUDE: RouteKey[] = ["reservation"];

/** Sitemap bilingüe con alternates hreflang: cada URL declara su equivalente. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const tours = await getTours();
  const keys = (Object.keys(routes) as RouteKey[]).filter(
    (key) => !SITEMAP_EXCLUDE.includes(key),
  );

  const pages = keys.flatMap((key) =>
    locales.map((locale) => {
      const segment = routes[key][locale];
      const url = `${site.url}/${locale}${segment ? `/${segment}` : ""}`;
      return {
        url,
        lastModified: new Date(),
        changeFrequency: key === "home" ? ("weekly" as const) : ("monthly" as const),
        priority: key === "home" ? 1 : key === "booking" ? 0.9 : 0.7,
        alternates: {
          languages: Object.fromEntries(
            locales.map((other) => [
              other,
              `${site.url}/${other}${routes[key][other] ? `/${routes[key][other]}` : ""}`,
            ]),
          ),
        },
      };
    }),
  );

  const tourPages = tours.flatMap((tour) =>
    locales.map((locale) => ({
      url: `${site.url}/${locale}/tours/${tour.slug}`,
      lastModified: new Date(tour.created_at),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  );

  return [...pages, ...tourPages];
}
