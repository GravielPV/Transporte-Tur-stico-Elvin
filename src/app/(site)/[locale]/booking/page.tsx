import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { alternatesFor, isLocale, type Locale } from "@/i18n/config";
import { getTours, getVehicles } from "@/lib/queries";
import { BookingForm } from "@/components/booking/booking-form";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale as Locale);
  return {
    title: dict.booking.title,
    description: dict.booking.subtitle,
    alternates: alternatesFor("booking", locale as Locale),
  };
}

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    service?: string;
    vehicle?: string;
    tour?: string;
    pickup?: string;
    dropoff?: string;
  }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const typedLocale = locale as Locale;
  const dict = getDictionary(typedLocale);

  const [vehicles, tours, initial] = await Promise.all([
    getVehicles(),
    getTours(),
    searchParams,
  ]);

  return (
    <div className="container-page py-16">
      <header className="max-w-2xl">
        <h1 className="section-title">{dict.booking.title}</h1>
        <p className="mt-3 text-lg text-slate-600">{dict.booking.subtitle}</p>
      </header>

      <div className="mt-10">
        <BookingForm
          locale={typedLocale}
          dict={dict}
          vehicles={vehicles}
          tours={tours}
          initial={initial}
        />
      </div>
    </div>
  );
}
