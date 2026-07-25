import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { alternatesFor, isLocale, type Locale } from "@/i18n/config";
import { getTours } from "@/lib/queries";
import { TourCard } from "@/components/site/cards";
import { EmptyState } from "@/components/site/empty-state";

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
    title: dict.tours.title,
    description: dict.tours.subtitle,
    alternates: alternatesFor("tours", locale as Locale),
  };
}

export default async function ToursPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const typedLocale = locale as Locale;
  const dict = getDictionary(typedLocale);
  const tours = await getTours();

  return (
    <div className="container-page py-16">
      <header className="max-w-2xl">
        <h1 className="section-title">{dict.tours.title}</h1>
        <p className="mt-3 text-lg text-slate-600">{dict.tours.subtitle}</p>
      </header>

      {tours.length === 0 ? (
        <EmptyState message={dict.tours.empty} cta={dict.contact.writeUs} />
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tours.map((tour) => (
            <TourCard key={tour.id} tour={tour} locale={typedLocale} dict={dict} />
          ))}
        </div>
      )}
    </div>
  );
}
