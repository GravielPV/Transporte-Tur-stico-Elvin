import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLocale, path, type Locale } from "@/i18n/config";
import { getTourBySlug } from "@/lib/queries";
import { formatMoney } from "@/lib/format";
import { CheckIcon, ClockIcon, MapPinIcon, UsersIcon } from "@/components/icons";
import { RemoteImage } from "@/components/site/remote-image";

export const revalidate = 300;

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const tour = await getTourBySlug(slug);
  if (!tour) return {};

  const title = locale === "es" ? tour.title_es : tour.title_en;
  const description = (locale === "es" ? tour.summary_es : tour.summary_en) ?? "";
  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/tours/${slug}`,
      languages: {
        es: `/es/tours/${slug}`,
        en: `/en/tours/${slug}`,
        "x-default": `/es/tours/${slug}`,
      },
    },
    openGraph: { title, description, images: tour.image_url ? [tour.image_url] : undefined },
  };
}

export default async function TourDetailPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const typedLocale = locale as Locale;
  const dict = getDictionary(typedLocale);

  const tour = await getTourBySlug(slug);
  if (!tour) notFound();

  const title = typedLocale === "es" ? tour.title_es : tour.title_en;
  const description = typedLocale === "es" ? tour.description_es : tour.description_en;
  const includes = typedLocale === "es" ? tour.includes_es : tour.includes_en;

  return (
    <div className="container-page py-12">
      <Link
        href={path("tours", typedLocale)}
        className="text-sm font-medium text-sea-700 hover:text-sea-900"
      >
        ← {dict.tours.backToTours}
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <article>
          <h1 className="text-3xl font-bold tracking-tight text-sea-950 sm:text-4xl">{title}</h1>
          {tour.location && (
            <p className="mt-3 flex items-center gap-2 text-slate-600">
              <MapPinIcon className="h-5 w-5 text-sea-600" />
              {tour.location}
            </p>
          )}

          <div className="mt-6 overflow-hidden rounded-card border border-slate-200">
            {tour.image_url ? (
              <RemoteImage
                src={tour.image_url}
                alt={title}
                width={1200}
                height={640}
                className="h-80 w-full object-cover"
                priority
              />
            ) : (
              <div className="grid h-80 place-items-center bg-gradient-to-br from-sea-100 to-sea-200 text-sea-700">
                {title}
              </div>
            )}
          </div>

          {description && (
            <p className="mt-8 whitespace-pre-line text-lg leading-relaxed text-slate-700">
              {description}
            </p>
          )}

          {includes.length > 0 && (
            <section className="mt-10">
              <h2 className="text-xl font-semibold text-sea-950">{dict.tours.includes}</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {includes.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-slate-700">
                    <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-sea-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        {/* Panel de reserva */}
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="card p-6">
            {tour.price_per_person !== null && (
              <p className="text-3xl font-bold text-sea-900">
                {formatMoney(tour.price_per_person, typedLocale)}
                <span className="ml-2 text-sm font-normal text-slate-500">
                  {dict.tours.perPerson}
                </span>
              </p>
            )}

            <dl className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
              {tour.duration_hours !== null && (
                <div className="flex items-center gap-2">
                  <ClockIcon className="h-4 w-4 text-sea-600" />
                  <span>
                    {dict.tours.duration}: {tour.duration_hours} {dict.tours.hours}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <UsersIcon className="h-4 w-4 text-sea-600" />
                <span>
                  {dict.tours.minPeople}: {tour.min_people} {dict.tours.people}
                </span>
              </div>
            </dl>

            <Link
              href={`${path("booking", typedLocale)}?service=tour&tour=${tour.id}`}
              className="btn-primary mt-6 w-full"
            >
              {dict.tours.book}
            </Link>
            <p className="mt-3 text-center text-xs text-slate-500">{dict.booking.estimateNote}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
