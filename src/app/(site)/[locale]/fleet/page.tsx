import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { alternatesFor, isLocale, type Locale } from "@/i18n/config";
import { getVehicles } from "@/lib/queries";
import { VehicleCard } from "@/components/site/cards";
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
    title: dict.fleet.title,
    description: dict.fleet.subtitle,
    alternates: alternatesFor("fleet", locale as Locale),
  };
}

export default async function FleetPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const typedLocale = locale as Locale;
  const dict = getDictionary(typedLocale);
  const vehicles = await getVehicles();

  return (
    <div className="container-page py-16">
      <header className="max-w-2xl">
        <h1 className="section-title">{dict.fleet.title}</h1>
        <p className="mt-3 text-lg text-slate-600">{dict.fleet.subtitle}</p>
      </header>

      {vehicles.length === 0 ? (
        <EmptyState message={dict.fleet.empty} cta={dict.contact.writeUs} />
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} locale={typedLocale} dict={dict} />
          ))}
        </div>
      )}
    </div>
  );
}
