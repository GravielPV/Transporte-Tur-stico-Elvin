import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { alternatesFor, isLocale, path, type Locale } from "@/i18n/config";
import { getTours, getTransferRoutes, getVehicles } from "@/lib/queries";
import { formatMoney } from "@/lib/format";
import { site, whatsappLink } from "@/config/site";
import { QuoteCalculator } from "@/components/site/quote-calculator";
import { RouteTable } from "@/components/site/route-table";
import { Faq, faqJsonLd } from "@/components/site/sections";
import { EmptyState } from "@/components/site/empty-state";
import {
  ArrowRightIcon,
  CheckIcon,
  ClockIcon,
  UsersIcon,
  WhatsAppIcon,
} from "@/components/icons";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale as Locale);
  return {
    title: dict.rates.title,
    description: dict.rates.subtitle,
    alternates: alternatesFor("rates", locale as Locale),
  };
}

export default async function RatesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const typedLocale = locale as Locale;
  const dict = getDictionary(typedLocale);

  const [routes, tours, vehicles] = await Promise.all([
    getTransferRoutes(),
    getTours(),
    getVehicles(),
  ]);

  const rentals = vehicles.filter((vehicle) => vehicle.daily_rate !== null);

  return (
    <>
      {/* ---------------------------- Encabezado ---------------------------- */}
      <section className="border-b border-slate-200 bg-sea-950">
        <div className="container-page grid gap-10 py-16 lg:grid-cols-[1fr_460px] lg:items-center lg:py-20">
          <div>
            <p className="inline-flex rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-sea-200">
              {dict.rates.eyebrow}
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              {dict.rates.title}
            </h1>
            <p className="mt-4 max-w-xl text-lg text-sea-100/90">{dict.rates.subtitle}</p>

            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {dict.rates.included.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-sea-100">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-leaf-300" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* El cotizador va arriba del todo: es a lo que viene el visitante. */}
          {routes.length > 0 && (
            <div className="lg:justify-self-end">
              <QuoteCalculator routes={routes} locale={typedLocale} dict={dict} />
            </div>
          )}
        </div>
      </section>

      {/* ------------------------------ Traslados ------------------------------ */}
      <section className="container-page py-16">
        <div className="max-w-2xl">
          <h2 className="section-title">{dict.rates.transfersTitle}</h2>
          <p className="mt-3 text-lg text-slate-600">{dict.rates.transfersSubtitle}</p>
        </div>

        <div className="mt-8">
          {routes.length === 0 ? (
            <EmptyState message={dict.rates.empty} cta={dict.contact.writeUs} />
          ) : (
            <RouteTable routes={routes} locale={typedLocale} dict={dict} />
          )}
        </div>
      </section>

      {/* ----------------------------- Excursiones ----------------------------- */}
      {tours.length > 0 && (
        <section className="bg-slate-50 py-16">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <h2 className="section-title">{dict.rates.toursTitle}</h2>
                <p className="mt-3 text-lg text-slate-600">{dict.rates.toursSubtitle}</p>
              </div>
              <Link
                href={path("tours", typedLocale)}
                className="text-sm font-semibold text-sea-700 hover:text-sea-900"
              >
                {dict.tours.title} →
              </Link>
            </div>

            <ul className="mt-8 divide-y divide-slate-200 overflow-hidden rounded-card border border-slate-200 bg-white">
              {tours.map((tour) => (
                <li key={tour.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                  <div className="min-w-48 flex-1">
                    <Link
                      href={path("tours", typedLocale, tour.slug)}
                      className="font-semibold text-sea-950 hover:text-sea-700 hover:underline"
                    >
                      {typedLocale === "es" ? tour.title_es : tour.title_en}
                    </Link>
                    <p className="mt-0.5 flex flex-wrap gap-x-4 text-sm text-slate-500">
                      {tour.location && <span>{tour.location}</span>}
                      {tour.duration_hours !== null && (
                        <span className="inline-flex items-center gap-1.5">
                          <ClockIcon className="h-3.5 w-3.5" />
                          {tour.duration_hours} {dict.tours.hours}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <UsersIcon className="h-3.5 w-3.5" />
                        {dict.tours.minPeople} {tour.min_people}
                      </span>
                    </p>
                  </div>

                  <p className="text-right">
                    {tour.price_per_person !== null ? (
                      <>
                        <span className="text-lg font-bold text-sea-900">
                          {formatMoney(tour.price_per_person, typedLocale)}
                        </span>
                        <span className="block text-xs text-slate-500">
                          {dict.tours.perPerson}
                        </span>
                      </>
                    ) : (
                      <span className="text-sm font-semibold text-sea-700">
                        {dict.rates.consult}
                      </span>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* --------------------------- Renta por día --------------------------- */}
      {rentals.length > 0 && (
        <section className="container-page py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="section-title">{dict.rates.rentalTitle}</h2>
              <p className="mt-3 text-lg text-slate-600">{dict.rates.rentalSubtitle}</p>
            </div>
            <Link
              href={path("fleet", typedLocale)}
              className="text-sm font-semibold text-sea-700 hover:text-sea-900"
            >
              {dict.fleet.title} →
            </Link>
          </div>

          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {rentals.map((vehicle) => (
              <li key={vehicle.id} className="card flex flex-col p-5">
                <span className="badge w-fit bg-sea-50 text-sea-700">
                  {dict.fleet.categories[vehicle.category]}
                </span>
                <h3 className="mt-3 font-semibold text-sea-950">{vehicle.name}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                  <UsersIcon className="h-4 w-4" />
                  {vehicle.capacity} {dict.fleet.passengers}
                </p>
                <p className="mt-auto pt-4">
                  <span className="text-xl font-bold text-sea-800">
                    {formatMoney(vehicle.daily_rate, typedLocale)}
                  </span>
                  <span className="block text-xs text-slate-500">{dict.fleet.perDay}</span>
                </p>
                <Link
                  href={`${path("booking", typedLocale)}?service=daily_rental&vehicle=${vehicle.id}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sea-700 hover:text-sea-900"
                >
                  {dict.fleet.book}
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ------------------------- Letra pequeña honesta ------------------------- */}
      <section className="border-y border-slate-200 bg-slate-50 py-16">
        <div className="container-page grid gap-10 lg:grid-cols-3">
          <div>
            <h2 className="text-lg font-semibold text-sea-950">{dict.rates.includedTitle}</h2>
            <ul className="mt-4 space-y-2.5">
              {dict.rates.included.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-slate-600">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-leaf-500" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-sea-950">{dict.rates.notIncludedTitle}</h2>
            <ul className="mt-4 space-y-2.5">
              {dict.rates.notIncluded.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-slate-600">
                  <span aria-hidden className="mt-0.5 w-4 shrink-0 text-center text-slate-400">
                    ×
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-sea-950">{dict.rates.notesTitle}</h2>
            <ul className="mt-4 space-y-2.5">
              {dict.rates.notes.map((item) => (
                <li key={item} className="text-sm leading-relaxed text-slate-600">
                  {item}
                </li>
              ))}
            </ul>
            <Link
              href={path("terms", typedLocale)}
              className="mt-4 inline-block text-sm font-semibold text-sea-700 hover:underline"
            >
              {dict.terms.title} →
            </Link>
          </div>
        </div>
      </section>

      <Faq dict={dict} />

      {/* ------------------------------ CTA final ------------------------------ */}
      <section className="container-page pb-8">
        <div className="rounded-card bg-gradient-to-br from-sea-700 to-sea-900 px-8 py-14 text-center text-white">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{dict.booking.title}</h2>
          <p className="mx-auto mt-3 max-w-xl text-sea-100">{dict.booking.subtitle}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={path("booking", typedLocale)} className="btn-accent">
              {dict.hero.ctaPrimary}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <a
              href={whatsappLink(dict.contact.defaultMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1fb757]"
            >
              <WhatsAppIcon className="h-4 w-4" />
              {site.whatsappDisplay}
            </a>
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(dict)) }}
      />
    </>
  );
}
