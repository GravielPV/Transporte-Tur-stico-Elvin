import Link from "next/link";
import { path, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { site, whatsappLink } from "@/config/site";
import { formatMoney } from "@/lib/format";
import { routeFromPrice, type TransferRoute } from "@/lib/types";
import { ArrowRightIcon, ClockIcon, MapPinIcon, StarIcon } from "@/components/icons";

/* --------------------------------------------------------------------------
   Secciones que comparten la portada y la página de tarifas.
   -------------------------------------------------------------------------- */

/** Cifras de confianza. Cada una se oculta si no está configurada en site.ts. */
export function TrustStats({ dict }: { dict: Dictionary }) {
  const stats = [
    { value: site.trust.years, label: dict.hero.stats.years },
    { value: site.trust.trips, label: dict.hero.stats.trips },
    {
      value: site.trust.rating ? `${site.trust.rating}★` : "",
      label: dict.hero.stats.rating,
    },
  ].filter((stat) => stat.value);

  if (stats.length === 0) return null;

  return (
    <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/15 pt-8">
      {stats.map((stat) => (
        <div key={stat.label}>
          <dt className="text-2xl font-bold text-white">{stat.value}</dt>
          <dd className="mt-1 text-xs text-sea-300">{stat.label}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Bloque de precios de la portada: las rutas marcadas como destacadas. */
export function FeaturedRates({
  routes,
  locale,
  dict,
}: {
  routes: TransferRoute[];
  locale: Locale;
  dict: Dictionary;
}) {
  if (routes.length === 0) return null;

  return (
    <section className="bg-slate-50 py-20">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-leaf-600">
              {dict.rates.eyebrow}
            </p>
            <h2 className="section-title mt-2">{dict.rates.transfersTitle}</h2>
            <p className="mt-3 text-lg text-slate-600">{dict.rates.transfersSubtitle}</p>
          </div>
          <Link
            href={path("rates", locale)}
            className="text-sm font-semibold text-sea-700 hover:text-sea-900"
          >
            {dict.rates.title} →
          </Link>
        </div>

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {routes.map((route) => {
            const from = routeFromPrice(route);
            return (
              <li key={route.id}>
                <Link
                  href={`${path("booking", locale)}?service=transfer&pickup=${encodeURIComponent(
                    route.origin,
                  )}&dropoff=${encodeURIComponent(route.destination)}`}
                  className="card group flex h-full flex-col p-5 transition-shadow hover:shadow-md"
                >
                  <p className="flex items-start gap-2 text-sm text-slate-500">
                    <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-sea-600" />
                    {route.origin}
                  </p>
                  <p className="mt-1 text-lg font-semibold text-sea-950">{route.destination}</p>

                  {route.duration_minutes !== null && (
                    <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
                      <ClockIcon className="h-4 w-4 text-sea-600" />
                      {route.duration_minutes} {dict.rates.minutes}
                    </p>
                  )}

                  <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
                    {from !== null ? (
                      <p className="text-sm text-slate-500">
                        {dict.fleet.from}{" "}
                        <span className="text-xl font-bold text-sea-800">
                          {formatMoney(from, locale)}
                        </span>
                        <span className="block text-xs">{dict.rates.perVehicle}</span>
                      </p>
                    ) : (
                      <p className="text-sm font-semibold text-sea-700">{dict.rates.consult}</p>
                    )}
                    <ArrowRightIcon className="h-5 w-5 text-sea-600 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** Los tres pasos de una reserva. */
export function HowItWorks({ dict }: { dict: Dictionary }) {
  return (
    <section className="container-page py-20">
      <div className="max-w-2xl">
        <h2 className="section-title">{dict.howItWorks.title}</h2>
        <p className="mt-3 text-lg text-slate-600">{dict.howItWorks.subtitle}</p>
      </div>

      <ol className="mt-10 grid gap-8 md:grid-cols-3">
        {dict.howItWorks.steps.map((step, index) => (
          <li key={step.title} className="relative">
            {/* Línea que une los pasos, solo en escritorio. */}
            {index < dict.howItWorks.steps.length - 1 && (
              <span
                aria-hidden
                className="absolute left-12 right-0 top-5 hidden h-px bg-slate-200 md:block"
              />
            )}
            <span className="relative grid h-10 w-10 place-items-center rounded-full bg-sea-700 text-sm font-bold text-white">
              {index + 1}
            </span>
            <h3 className="mt-4 text-lg font-semibold text-sea-950">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/**
 * Preguntas frecuentes. Usa `<details>`, así que funciona sin JavaScript y sin
 * enviar nada al cliente. El bloque JSON-LD lo pinta `faqJsonLd`.
 */
export function Faq({ dict }: { dict: Dictionary }) {
  return (
    <section className="container-page py-20">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-start">
        <div>
          <h2 className="section-title">{dict.faq.title}</h2>
          <p className="mt-3 text-lg text-slate-600">{dict.faq.subtitle}</p>
          <a
            href={whatsappLink(dict.contact.defaultMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary mt-6"
          >
            {dict.contact.writeUs}
          </a>
        </div>

        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {dict.faq.items.map((item) => (
            <details key={item.question} className="group py-4">
              {/* `list-none` no basta en Safari: el triángulo del <summary> es
                  un pseudoelemento propio de WebKit y hay que ocultarlo aparte. */}
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-sea-950 [&::-webkit-details-marker]:hidden">
                {item.question}
                <span
                  aria-hidden
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sea-50 text-sea-700 transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 pr-10 text-sm leading-relaxed text-slate-600">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Datos estructurados de la FAQ: Google puede mostrarlas desplegables. */
export function faqJsonLd(dict: Dictionary) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: dict.faq.items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/** Zonas cubiertas. Además de informar, alimenta el SEO local. */
export function Coverage({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  return (
    <section className="border-y border-slate-200 bg-white py-16">
      <div className="container-page">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-sea-950">
            {dict.coverage.title}
          </h2>
          <p className="mt-2 text-slate-600">{dict.coverage.subtitle}</p>
        </div>

        <ul className="mt-8 flex flex-wrap gap-2">
          {site.serviceAreas.map((area) => (
            <li
              key={area}
              className="inline-flex items-center gap-1.5 rounded-full bg-sea-50 px-4 py-2 text-sm font-medium text-sea-800"
            >
              <MapPinIcon className="h-3.5 w-3.5" />
              {area}
            </li>
          ))}
        </ul>

        <p className="mt-6 text-sm text-slate-500">
          {dict.coverage.note}{" "}
          <Link
            href={path("contact", locale)}
            className="font-semibold text-sea-700 hover:underline"
          >
            {dict.nav.contact}
          </Link>
        </p>
      </div>
    </section>
  );
}

/**
 * Reseñas de clientes.
 *
 * Se lee de `site.testimonials`, que viene vacío a propósito: publicar
 * testimonios inventados engaña al visitante. Mientras no haya reseñas reales,
 * la sección enseña solo el enlace a la ficha de Google.
 */
export function Testimonials({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const reviews = site.testimonials;

  return (
    <section className="container-page py-20">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 className="section-title">{dict.testimonials.title}</h2>
          <p className="mt-3 text-lg text-slate-600">{dict.testimonials.subtitle}</p>

          {site.trust.rating && (
            <div className="mt-5 flex items-center gap-2 text-sand-500">
              {Array.from({ length: 5 }).map((_, index) => (
                <StarIcon key={index} className="h-5 w-5" />
              ))}
              <span className="ml-2 text-sm font-semibold text-slate-700">
                {site.trust.rating} / 5
                {site.trust.reviewCount && (
                  <span className="font-normal text-slate-500">
                    {" "}
                    · {site.trust.reviewCount}
                  </span>
                )}
              </span>
            </div>
          )}

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={site.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              {dict.reviews.cta}
            </a>
            <a
              href={site.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              {dict.reviews.leaveReview}
            </a>
          </div>
        </div>

        {reviews.length > 0 ? (
          <ul className="grid gap-4">
            {reviews.slice(0, 3).map((review) => (
              <li key={review.name} className="card p-5">
                <div className="flex items-center gap-1 text-sand-500">
                  {Array.from({ length: review.rating }).map((_, index) => (
                    <StarIcon key={index} className="h-4 w-4" />
                  ))}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  “{review.text[locale]}”
                </p>
                <p className="mt-3 text-sm font-semibold text-sea-950">
                  {review.name}
                  <span className="font-normal text-slate-500"> · {review.origin}</span>
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="overflow-hidden rounded-card border border-slate-200 bg-slate-100">
            {site.googleMapsEmbed ? (
              <iframe
                src={site.googleMapsEmbed}
                title="Google Maps"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-80 w-full border-0"
              />
            ) : (
              <div className="flex h-80 flex-col items-center justify-center gap-3 text-slate-500">
                <MapPinIcon className="h-8 w-8" />
                <p className="max-w-xs text-center text-sm">{site.address}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
