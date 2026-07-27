import Link from "next/link";
import { path, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import type { Tour, Vehicle } from "@/lib/types";
import { formatMoney } from "@/lib/format";
import { ClockIcon, LuggageIcon, MapPinIcon, UsersIcon } from "@/components/icons";
import { RemoteImage } from "@/components/site/remote-image";

/** Marcador de posición cuando todavía no se ha subido una foto. */
function ImageSlot({ src, alt }: { src: string | null; alt: string }) {
  if (!src) {
    return (
      <div className="flex h-48 w-full items-center justify-center bg-gradient-to-br from-sea-100 to-sea-200 text-sea-700">
        <span className="text-sm font-medium opacity-70">{alt}</span>
      </div>
    );
  }
  return (
    <RemoteImage
      src={src}
      alt={alt}
      width={640}
      height={360}
      className="h-48 w-full object-cover"
    />
  );
}

export function VehicleCard({
  vehicle,
  locale,
  dict,
}: {
  vehicle: Vehicle;
  locale: Locale;
  dict: Dictionary;
}) {
  const description = locale === "es" ? vehicle.description_es : vehicle.description_en;
  const category =
    dict.fleet.categories[vehicle.category as keyof typeof dict.fleet.categories] ??
    vehicle.category;

  return (
    <article className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-md">
      <ImageSlot src={vehicle.image_url} alt={vehicle.name} />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold text-sea-950">{vehicle.name}</h3>
          <span className="badge bg-sea-50 text-sea-700">{category}</span>
        </div>

        {description && <p className="mt-2 text-sm text-slate-600">{description}</p>}

        <dl className="mt-4 flex flex-wrap gap-4 text-sm text-slate-600">
          <div className="flex items-center gap-1.5">
            <UsersIcon className="h-4 w-4 text-sea-600" />
            {vehicle.capacity} {dict.fleet.passengers}
          </div>
          <div className="flex items-center gap-1.5">
            <LuggageIcon className="h-4 w-4 text-sea-600" />
            {vehicle.luggage} {dict.fleet.luggage}
          </div>
        </dl>

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
          {vehicle.daily_rate !== null && (
            <p className="text-sm text-slate-500">
              {dict.fleet.from}{" "}
              <span className="text-base font-semibold text-sea-800">
                {formatMoney(vehicle.daily_rate, locale)}
              </span>{" "}
              {dict.fleet.perDay}
            </p>
          )}
          <Link
            href={`${path("booking", locale)}?service=daily_rental&vehicle=${vehicle.id}`}
            className="text-sm font-semibold text-sea-700 hover:text-sea-900"
          >
            {dict.fleet.book} →
          </Link>
        </div>
      </div>
    </article>
  );
}

export function TourCard({
  tour,
  locale,
  dict,
}: {
  tour: Tour;
  locale: Locale;
  dict: Dictionary;
}) {
  const title = locale === "es" ? tour.title_es : tour.title_en;
  const summary = locale === "es" ? tour.summary_es : tour.summary_en;

  return (
    <article className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-md">
      <ImageSlot src={tour.image_url} alt={title} />
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold text-sea-950">{title}</h3>
        {tour.location && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
            <MapPinIcon className="h-4 w-4 text-sea-600" />
            {tour.location}
          </p>
        )}
        {summary && <p className="mt-3 flex-1 text-sm text-slate-600">{summary}</p>}

        <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-600">
          {tour.duration_hours !== null && (
            <span className="flex items-center gap-1.5">
              <ClockIcon className="h-4 w-4 text-sea-600" />
              {tour.duration_hours} {dict.tours.hours}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <UsersIcon className="h-4 w-4 text-sea-600" />
            {dict.tours.minPeople} {tour.min_people}
          </span>
        </div>

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
          {tour.price_per_person !== null && (
            <p className="text-sm text-slate-500">
              <span className="text-base font-semibold text-sea-800">
                {formatMoney(tour.price_per_person, locale)}
              </span>{" "}
              {dict.tours.perPerson}
            </p>
          )}
          <Link
            href={path("tours", locale, tour.slug)}
            className="text-sm font-semibold text-sea-700 hover:text-sea-900"
          >
            {dict.tours.book} →
          </Link>
        </div>
      </div>
    </article>
  );
}
