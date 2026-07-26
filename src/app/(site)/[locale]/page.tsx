import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLocale, path, type Locale } from "@/i18n/config";
import { getTours, getTransferRoutes, getVehicles } from "@/lib/queries";
import { site, whatsappLink } from "@/config/site";
import { TourCard, VehicleCard } from "@/components/site/cards";
import {
  Coverage,
  Faq,
  FeaturedRates,
  HowItWorks,
  Testimonials,
  TrustStats,
  faqJsonLd,
} from "@/components/site/sections";
import {
  ArrowRightIcon,
  CalendarIcon,
  CarIcon,
  CheckIcon,
  MapPinIcon,
  WhatsAppIcon,
} from "@/components/icons";

export const revalidate = 300;

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const typedLocale = locale as Locale;
  const dict = getDictionary(typedLocale);

  const [tours, vehicles, routes] = await Promise.all([
    getTours(),
    getVehicles(),
    getTransferRoutes(),
  ]);

  // Las destacadas son las que el cliente marca en el panel; si no ha marcado
  // ninguna, se muestran las primeras por orden en lugar de dejar el hueco.
  const featured = routes.filter((route) => route.featured);
  const homeRoutes = (featured.length > 0 ? featured : routes).slice(0, 6);

  const services = [
    {
      key: "transfer" as const,
      icon: MapPinIcon,
      href: `${path("booking", typedLocale)}?service=transfer`,
    },
    { key: "tour" as const, icon: CalendarIcon, href: path("tours", typedLocale) },
    {
      key: "daily_rental" as const,
      icon: CarIcon,
      href: `${path("booking", typedLocale)}?service=daily_rental`,
    },
  ];

  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden bg-sea-950">
        <div
          aria-hidden
          // Verde y amarillo del logo difuminados sobre el azul marino.
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(140,188,72,0.28),transparent_60%),radial-gradient(ellipse_at_bottom_left,rgba(245,184,26,0.22),transparent_55%)]"
        />
        <div className="container-page relative grid gap-12 py-20 lg:grid-cols-2 lg:items-center lg:py-28">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-sea-200">
              {dict.hero.eyebrow}
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              {dict.hero.title}
            </h1>
            <p className="mt-5 max-w-xl text-lg text-sea-100/90">{dict.hero.subtitle}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={path("booking", typedLocale)} className="btn-accent">
                {dict.hero.ctaPrimary}
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                href={path("rates", typedLocale)}
                className="btn border border-white/25 text-white hover:bg-white/10"
              >
                {dict.rates.title}
              </Link>
            </div>

            <TrustStats dict={dict} />
          </div>

          {/* Tarjeta de reserva rápida */}
          <div className="lg:justify-self-end">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl shadow-black/30">
              <p className="text-sm font-semibold uppercase tracking-wide text-sea-700">
                {dict.booking.title}
              </p>
              <p className="mt-2 text-sm text-slate-600">{dict.booking.subtitle}</p>
              <div className="mt-5 space-y-2.5">
                {services.map(({ key, icon: Icon }) => (
                  <Link
                    key={key}
                    href={`${path("booking", typedLocale)}?service=${key}`}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 p-3.5 transition-colors hover:border-sea-300 hover:bg-sea-50"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-sea-50 text-sea-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-sm font-medium text-slate-800">
                      {dict.services[key].title}
                    </span>
                    <ArrowRightIcon className="ml-auto h-4 w-4 text-slate-400" />
                  </Link>
                ))}
              </div>
              <a
                href={whatsappLink(dict.contact.defaultMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1fb757]"
              >
                <WhatsAppIcon className="h-4 w-4" />
                {dict.contact.writeUs}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Servicios ---------------- */}
      <section className="container-page py-20">
        <div className="max-w-2xl">
          <h2 className="section-title">{dict.services.title}</h2>
          <p className="mt-3 text-lg text-slate-600">{dict.services.subtitle}</p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {services.map(({ key, icon: Icon, href }) => (
            <Link key={key} href={href} className="card group p-6 transition-shadow hover:shadow-md">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-sea-700 text-white">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-xl font-semibold text-sea-950">
                {dict.services[key].title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {dict.services[key].description}
              </p>
              <p className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-sea-700">
                {dict.services[key].cta}
                <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------- Tarifas destacadas ---------------- */}
      <FeaturedRates routes={homeRoutes} locale={typedLocale} dict={dict} />

      {/* ---------------- Cómo funciona ---------------- */}
      <HowItWorks dict={dict} />

      {/* ---------------- Excursiones destacadas ---------------- */}
      {tours.length > 0 && (
        <section className="bg-slate-50 py-20">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <h2 className="section-title">{dict.tours.title}</h2>
                <p className="mt-3 text-lg text-slate-600">{dict.tours.subtitle}</p>
              </div>
              <Link
                href={path("tours", typedLocale)}
                className="text-sm font-semibold text-sea-700 hover:text-sea-900"
              >
                {dict.hero.ctaSecondary} →
              </Link>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {tours.slice(0, 3).map((tour) => (
                <TourCard key={tour.id} tour={tour} locale={typedLocale} dict={dict} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------------- Flota ---------------- */}
      {vehicles.length > 0 && (
        <section className="container-page py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="section-title">{dict.fleet.title}</h2>
              <p className="mt-3 text-lg text-slate-600">{dict.fleet.subtitle}</p>
            </div>
            <Link
              href={path("fleet", typedLocale)}
              className="text-sm font-semibold text-sea-700 hover:text-sea-900"
            >
              {dict.fleet.title} →
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.slice(0, 3).map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} locale={typedLocale} dict={dict} />
            ))}
          </div>
        </section>
      )}

      {/* ---------------- Por qué nosotros ---------------- */}
      <section className="bg-sea-950 py-20 text-white">
        <div className="container-page">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{dict.why.title}</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {dict.why.items.map((item) => (
              <div key={item.title}>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-leaf-400/20 text-leaf-300">
                  <CheckIcon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-sea-200/90">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Cobertura ---------------- */}
      <Coverage dict={dict} locale={typedLocale} />

      {/* ---------------- Reseñas ---------------- */}
      <Testimonials dict={dict} locale={typedLocale} />

      {/* ---------------- Preguntas frecuentes ---------------- */}
      <Faq dict={dict} />

      {/* ---------------- CTA final ---------------- */}
      <section className="container-page pb-8">
        <div className="rounded-card bg-gradient-to-br from-sea-700 to-sea-900 px-8 py-14 text-center text-white">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{dict.hero.title}</h2>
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
