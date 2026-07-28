"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Calendar } from "@/components/booking/calendar";
import { createBooking } from "@/app/actions/booking";
import { path, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import type { ServiceType, Tour, Vehicle } from "@/lib/types";
import { addDays, formatDate, todayISO } from "@/lib/dates";
import { formatMoney } from "@/lib/format";
import { site, whatsappLink } from "@/config/site";
import {
  CalendarIcon,
  CarIcon,
  CheckIcon,
  MapPinIcon,
  PlaneIcon,
  WhatsAppIcon,
} from "@/components/icons";

interface Props {
  locale: Locale;
  dict: Dictionary;
  vehicles: Vehicle[];
  tours: Tour[];
  /**
   * Valores que llegan por la URL. `pickup` y `dropoff` los rellena la página
   * de tarifas: quien pulsa «reservar este traslado» ya eligió la ruta, así
   * que no tiene sentido pedírsela otra vez.
   */
  initial: {
    service?: string;
    vehicle?: string;
    tour?: string;
    pickup?: string;
    dropoff?: string;
  };
}

const SERVICES: ServiceType[] = ["transfer", "tour", "daily_rental"];
const SERVICE_ICONS = { transfer: MapPinIcon, tour: CalendarIcon, daily_rental: CarIcon };

export function BookingForm({ locale, dict, vehicles, tours, initial }: Props) {
  const router = useRouter();
  const today = useMemo(() => todayISO(), []);
  const minDate = useMemo(() => addDays(today, site.minLeadDays), [today]);
  const maxDate = useMemo(() => addDays(today, site.maxAdvanceDays), [today]);

  const [step, setStep] = useState(1);
  const [service, setService] = useState<ServiceType>(
    SERVICES.includes(initial.service as ServiceType)
      ? (initial.service as ServiceType)
      : "transfer",
  );
  const [vehicleId, setVehicleId] = useState<string>(initial.vehicle ?? "");
  const [tourId, setTourId] = useState<string>(initial.tour ?? tours[0]?.id ?? "");
  const [date, setDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [time, setTime] = useState("09:00");
  const [passengers, setPassengers] = useState(2);
  const [pickup, setPickup] = useState(initial.pickup ?? "");
  const [dropoff, setDropoff] = useState(initial.dropoff ?? "");
  const [flight, setFlight] = useState("");
  const [notes, setNotes] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [unavailable, setUnavailable] = useState<Set<string>>(new Set());
  const [loadingDates, setLoadingDates] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const selectedVehicle = vehicles.find((v) => v.id === vehicleId) ?? null;
  const selectedTour = tours.find((t) => t.id === tourId) ?? null;
  const isRental = service === "daily_rental";

  /**
   * Si el grupo no cabe en ningún vehículo, el calendario saldría entero
   * bloqueado sin explicación. Mejor decirlo y ofrecer WhatsApp.
   */
  const fleetCapacity = vehicles.reduce((max, vehicle) => Math.max(max, vehicle.capacity), 0);
  const overCapacity = fleetCapacity > 0 && passengers > fleetCapacity;

  /** Disponibilidad real: depende del servicio, el vehículo y el nº de pasajeros. */
  useEffect(() => {
    const controller = new AbortController();
    setLoadingDates(true);

    const params = new URLSearchParams({
      service,
      passengers: String(passengers),
      from: today,
    });
    if (vehicleId) params.set("vehicle", vehicleId);

    fetch(`/api/availability?${params}`, { signal: controller.signal })
      .then((response) => response.json())
      .then((data: { dates?: string[] }) => setUnavailable(new Set(data.dates ?? [])))
      .catch(() => {
        /* sin datos de disponibilidad, el servidor revalida al enviar */
      })
      .finally(() => setLoadingDates(false));

    return () => controller.abort();
  }, [service, vehicleId, passengers, today]);

  /** Si la fecha elegida deja de estar disponible, se limpia. */
  useEffect(() => {
    if (date && unavailable.has(date)) {
      setDate(null);
      setEndDate(null);
    }
  }, [unavailable, date]);

  const estimate = useMemo(() => {
    if (service === "tour") {
      return selectedTour?.price_per_person
        ? Number(selectedTour.price_per_person) * passengers
        : null;
    }
    if (!selectedVehicle) return null;
    if (service === "transfer") {
      return selectedVehicle.transfer_base_rate ? Number(selectedVehicle.transfer_base_rate) : null;
    }
    if (!selectedVehicle.daily_rate || !date) return null;
    const days = endDate
      ? Math.round(
          (Date.parse(`${endDate}T00:00:00Z`) - Date.parse(`${date}T00:00:00Z`)) / 86_400_000,
        ) + 1
      : 1;
    return Number(selectedVehicle.daily_rate) * Math.max(days, 1);
  }, [service, selectedTour, selectedVehicle, passengers, date, endDate]);

  const canContinue =
    step === 1
      ? Boolean(date) && !overCapacity && (service !== "tour" || Boolean(tourId))
      : step === 2
        ? service !== "transfer" || pickup.trim().length > 1
        : name.trim().length > 1 && email.includes("@") && phone.trim().length > 6;

  function handleDateSelect(selected: string) {
    // En renta por día, el primer clic fija el inicio y el segundo el fin.
    if (!isRental) {
      setDate(selected);
      setEndDate(null);
      return;
    }
    if (!date || endDate || selected < date) {
      setDate(selected);
      setEndDate(null);
      return;
    }
    setEndDate(selected);
  }

  function handleSubmit() {
    if (!date) return;
    setError(null);

    startTransition(async () => {
      const result = await createBooking({
        service,
        vehicleId: vehicleId || null,
        tourId: service === "tour" ? tourId || null : null,
        date,
        endDate: isRental ? (endDate ?? date) : null,
        time: time || null,
        passengers,
        name,
        email,
        phone,
        pickup,
        dropoff,
        flight,
        notes,
        locale,
        website,
      });

      if (result.ok) {
        // Va directo a su página de reserva: ahí están el monto, los datos
        // bancarios y la subida del comprobante, que es lo que falta por
        // hacer. Antes se le daba solo el código y se le dejaba a su suerte.
        router.push(`${path("reservation", locale)}/${result.code}?t=${result.token}`);
        return;
      }

      setError(
        result.error === "unavailable"
          ? dict.booking.unavailableHelp
          : result.error === "lead_time"
            ? dict.booking.errors.dateTooSoon
            : result.error === "capacity"
              ? dict.booking.errors.capacity
              : dict.booking.errors.generic,
      );
    });
  }

  const steps = [dict.booking.steps.service, dict.booking.steps.details, dict.booking.steps.contact];

  return (
    <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-start">
      <div className="card p-6 sm:p-8">
        {/* Indicador de pasos */}
        <ol className="flex items-center gap-2 text-sm">
          {steps.map((label, index) => {
            const number = index + 1;
            const done = step > number;
            return (
              <li key={label} className="flex flex-1 items-center gap-2">
                <span
                  className={[
                    "grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold",
                    step === number
                      ? "bg-sea-700 text-white"
                      : done
                        ? "bg-sea-100 text-sea-700"
                        : "bg-slate-100 text-slate-400",
                  ].join(" ")}
                >
                  {done ? <CheckIcon className="h-4 w-4" /> : number}
                </span>
                <span
                  className={`hidden font-medium sm:block ${step === number ? "text-sea-900" : "text-slate-400"}`}
                >
                  {label}
                </span>
                {number < steps.length && <span className="h-px flex-1 bg-slate-200" />}
              </li>
            );
          })}
        </ol>

        <div className="mt-8">
          {/* -------- Paso 1: servicio + fecha -------- */}
          {step === 1 && (
            <div className="space-y-6">
              <fieldset>
                <legend className="field-label">{dict.booking.serviceQuestion}</legend>
                <div className="grid gap-3 sm:grid-cols-3">
                  {SERVICES.map((key) => {
                    const Icon = SERVICE_ICONS[key];
                    const active = service === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setService(key);
                          setEndDate(null);
                        }}
                        className={[
                          "flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors",
                          active
                            ? "border-sea-600 bg-sea-50 ring-2 ring-sea-500/20"
                            : "border-slate-200 hover:border-sea-300",
                        ].join(" ")}
                      >
                        <Icon className={`h-5 w-5 ${active ? "text-sea-700" : "text-slate-400"}`} />
                        <span className="text-sm font-semibold text-slate-800">
                          {dict.services[key].title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {service === "tour" && (
                <div>
                  <label htmlFor="tour" className="field-label">
                    {dict.booking.fields.tour}
                  </label>
                  <select
                    id="tour"
                    className="field"
                    value={tourId}
                    onChange={(event) => setTourId(event.target.value)}
                  >
                    {tours.map((tour) => (
                      <option key={tour.id} value={tour.id}>
                        {locale === "es" ? tour.title_es : tour.title_en}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="vehicle" className="field-label">
                    {dict.booking.fields.vehicle}
                  </label>
                  <select
                    id="vehicle"
                    className="field"
                    value={vehicleId}
                    onChange={(event) => setVehicleId(event.target.value)}
                  >
                    <option value="">{dict.booking.fields.vehicleAny}</option>
                    {vehicles.map((vehicle) => (
                      <option key={vehicle.id} value={vehicle.id}>
                        {vehicle.name} · {vehicle.capacity} {dict.fleet.passengers}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="passengers" className="field-label">
                    {dict.booking.fields.passengers}
                  </label>
                  <input
                    id="passengers"
                    type="number"
                    min={1}
                    max={60}
                    className="field"
                    value={passengers}
                    onChange={(event) => setPassengers(Math.max(1, Number(event.target.value)))}
                  />
                </div>
              </div>

              {overCapacity ? (
                <div className="rounded-xl border border-sand-300 bg-sand-50 p-5">
                  <p className="text-sm text-sand-900">{dict.booking.capacityWarning}</p>
                  <a
                    href={whatsappLink(
                      `${dict.contact.defaultMessage} (${passengers} ${dict.fleet.passengers})`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1fb757]"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    {dict.contact.writeUs}
                  </a>
                </div>
              ) : (
                <div>
                  <p className="field-label">
                    {isRental ? dict.booking.fields.startDate : dict.booking.fields.date}
                    {loadingDates && (
                      <span className="ml-2 font-normal text-slate-400">
                        {dict.booking.checking}
                      </span>
                    )}
                  </p>
                  <Calendar
                    value={date}
                    onChange={handleDateSelect}
                    unavailable={unavailable}
                    minDate={minDate}
                    maxDate={maxDate}
                    locale={locale}
                    rangeEnd={endDate}
                    loading={loadingDates}
                  />
                  {isRental && (
                    <p className="mt-2 text-xs text-slate-500">
                      {date && !endDate
                        ? `${dict.booking.fields.endDate} →`
                        : `${dict.booking.fields.startDate} → ${dict.booking.fields.endDate}`}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* -------- Paso 2: detalles -------- */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="time" className="field-label">
                    {dict.booking.fields.time}
                  </label>
                  <input
                    id="time"
                    type="time"
                    className="field"
                    value={time}
                    onChange={(event) => setTime(event.target.value)}
                  />
                </div>
                {isRental && (
                  <div>
                    <label htmlFor="end" className="field-label">
                      {dict.booking.fields.endDate}
                    </label>
                    <input
                      id="end"
                      type="date"
                      className="field"
                      value={endDate ?? date ?? ""}
                      min={date ?? minDate}
                      max={maxDate}
                      onChange={(event) => setEndDate(event.target.value)}
                    />
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="pickup" className="field-label">
                  {dict.booking.fields.pickup}
                </label>
                <input
                  id="pickup"
                  className="field"
                  placeholder={dict.booking.fields.pickupPlaceholder}
                  value={pickup}
                  onChange={(event) => setPickup(event.target.value)}
                />
              </div>

              {service !== "tour" && (
                <div>
                  <label htmlFor="dropoff" className="field-label">
                    {dict.booking.fields.dropoff}
                  </label>
                  <input
                    id="dropoff"
                    className="field"
                    placeholder={dict.booking.fields.dropoffPlaceholder}
                    value={dropoff}
                    onChange={(event) => setDropoff(event.target.value)}
                  />
                </div>
              )}

              {service === "transfer" && (
                <div>
                  <label htmlFor="flight" className="field-label">
                    <span className="inline-flex items-center gap-1.5">
                      <PlaneIcon className="h-4 w-4 text-sea-600" />
                      {dict.booking.fields.flight}
                    </span>
                  </label>
                  <input
                    id="flight"
                    className="field"
                    placeholder="AA1234"
                    value={flight}
                    onChange={(event) => setFlight(event.target.value)}
                  />
                  <p className="mt-1.5 text-xs text-slate-500">{dict.booking.fields.flightHint}</p>
                </div>
              )}

              <div>
                <label htmlFor="notes" className="field-label">
                  {dict.booking.fields.notes}
                </label>
                <textarea
                  id="notes"
                  rows={3}
                  className="field"
                  placeholder={dict.booking.fields.notesPlaceholder}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                />
              </div>
            </div>
          )}

          {/* -------- Paso 3: contacto -------- */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <label htmlFor="name" className="field-label">
                  {dict.booking.fields.name}
                </label>
                <input
                  id="name"
                  className="field"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="email" className="field-label">
                    {dict.booking.fields.email}
                  </label>
                  <input
                    id="email"
                    type="email"
                    className="field"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="field-label">
                    {dict.booking.fields.phone}
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    className="field"
                    autoComplete="tel"
                    placeholder="+1 809 000 0000"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                  />
                </div>
              </div>

              {/* Honeypot: oculto para personas, visible para bots. */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />

              {error && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Navegación */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-slate-100 pt-6">
          <button
            type="button"
            onClick={() => setStep((value) => Math.max(1, value - 1))}
            disabled={step === 1 || pending}
            className="btn-secondary"
          >
            {dict.booking.back}
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((value) => value + 1)}
              disabled={!canContinue}
              className="btn-primary"
            >
              {dict.booking.next}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!canContinue || pending}
              className="btn-primary"
            >
              {pending ? dict.booking.submitting : dict.booking.submit}
            </button>
          )}
        </div>
      </div>

      {/* -------- Resumen -------- */}
      <aside className="card p-6 lg:sticky lg:top-24">
        <h2 className="text-lg font-semibold text-sea-950">{dict.booking.summary}</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <Row label={dict.booking.steps.service} value={dict.services[service].title} />
          {service === "tour" && selectedTour && (
            <Row
              label={dict.booking.fields.tour}
              value={locale === "es" ? selectedTour.title_es : selectedTour.title_en}
            />
          )}
          <Row
            label={dict.booking.fields.vehicle}
            value={selectedVehicle?.name ?? dict.booking.fields.vehicleAny}
          />
          <Row
            label={isRental ? dict.booking.fields.startDate : dict.booking.fields.date}
            value={date ? formatDate(date, locale) : "—"}
          />
          {isRental && endDate && (
            <Row label={dict.booking.fields.endDate} value={formatDate(endDate, locale)} />
          )}
          <Row label={dict.booking.fields.time} value={time || "—"} />
          <Row label={dict.booking.fields.passengers} value={String(passengers)} />
        </dl>

        {estimate !== null && (
          <div className="mt-5 border-t border-slate-100 pt-5">
            <p className="flex items-baseline justify-between">
              <span className="text-sm text-slate-500">{dict.booking.estimate}</span>
              <span className="text-2xl font-bold text-sea-900">
                {formatMoney(estimate, locale)}
              </span>
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              {dict.booking.estimateNote} {dict.common.currencyNote}
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-medium text-slate-800">{value}</dd>
    </div>
  );
}
