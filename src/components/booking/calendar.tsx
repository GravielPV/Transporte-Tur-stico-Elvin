"use client";

import { useMemo, useState } from "react";
import { addDays, daysBetween } from "@/lib/dates";

interface CalendarProps {
  value: string | null;
  onChange: (date: string) => void;
  /** Fechas ISO no reservables (feriados, días libres, vehículo ocupado). */
  unavailable: Set<string>;
  minDate: string;
  maxDate: string;
  locale: string;
  /** Rango a resaltar, para la renta por día. */
  rangeEnd?: string | null;
  loading?: boolean;
}

/**
 * Calendario de un mes. Los días bloqueados no se pueden pulsar: el cliente ve
 * la disponibilidad real antes de escribir un solo dato de contacto.
 */
export function Calendar({
  value,
  onChange,
  unavailable,
  minDate,
  maxDate,
  locale,
  rangeEnd,
  loading,
}: CalendarProps) {
  const [cursor, setCursor] = useState(() => (value ?? minDate).slice(0, 7)); // YYYY-MM

  const { days, monthLabel, canGoBack, canGoForward } = useMemo(() => {
    const [year, month] = cursor.split("-").map(Number);
    const first = new Date(Date.UTC(year, month - 1, 1));
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    // La semana empieza en lunes (convención local).
    const leading = (first.getUTCDay() + 6) % 7;

    const cells: (string | null)[] = Array.from({ length: leading }, () => null);
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(`${cursor}-${String(day).padStart(2, "0")}`);
    }

    return {
      days: cells,
      monthLabel: new Intl.DateTimeFormat(locale === "es" ? "es-DO" : "en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(first),
      canGoBack: `${cursor}-01` > minDate.slice(0, 8) + "01",
      canGoForward: `${cursor}-01` < maxDate.slice(0, 8) + "01",
    };
  }, [cursor, locale, minDate, maxDate]);

  const weekdays = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(locale === "es" ? "es-DO" : "en-US", {
      weekday: "short",
      timeZone: "UTC",
    });
    // 2024-01-01 fue lunes.
    return Array.from({ length: 7 }, (_, i) =>
      formatter.format(new Date(Date.UTC(2024, 0, 1 + i))).slice(0, 2),
    );
  }, [locale]);

  const shiftMonth = (delta: number) => {
    const [year, month] = cursor.split("-").map(Number);
    const next = new Date(Date.UTC(year, month - 1 + delta, 1));
    setCursor(next.toISOString().slice(0, 7));
  };

  return (
    <div className="rounded-xl border border-slate-300 bg-white p-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          disabled={!canGoBack}
          className="rounded-lg px-2.5 py-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
          aria-label="←"
        >
          ←
        </button>
        <p className="text-sm font-semibold capitalize text-sea-950">{monthLabel}</p>
        <button
          type="button"
          onClick={() => shiftMonth(1)}
          disabled={!canGoForward}
          className="rounded-lg px-2.5 py-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
          aria-label="→"
        >
          →
        </button>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-medium uppercase text-slate-400">
        {weekdays.map((day, index) => (
          <span key={index}>{day}</span>
        ))}
      </div>

      <div className={`mt-1 grid grid-cols-7 gap-1 ${loading ? "opacity-50" : ""}`}>
        {days.map((day, index) => {
          if (!day) return <span key={`empty-${index}`} />;

          const outOfRange = day < minDate || day > maxDate;
          const blocked = unavailable.has(day);
          const disabled = outOfRange || blocked;
          const selected = day === value;
          const inRange =
            Boolean(rangeEnd && value) &&
            daysBetween(value!, day) > 0 &&
            daysBetween(day, rangeEnd!) >= 0;

          return (
            <button
              key={day}
              type="button"
              disabled={disabled}
              onClick={() => onChange(day)}
              aria-pressed={selected}
              className={[
                "aspect-square rounded-lg text-sm font-medium transition-colors",
                selected
                  ? "bg-sea-700 text-white"
                  : inRange
                    ? "bg-sea-100 text-sea-900"
                    : disabled
                      ? "cursor-not-allowed text-slate-300 line-through"
                      : "text-slate-700 hover:bg-sea-50",
              ].join(" ")}
            >
              {Number(day.slice(-2))}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Primer día reservable a partir de `from`, saltando los bloqueados. */
export function firstAvailable(from: string, unavailable: Set<string>, limit = 60): string {
  let candidate = from;
  for (let i = 0; i < limit; i++) {
    if (!unavailable.has(candidate)) return candidate;
    candidate = addDays(candidate, 1);
  }
  return from;
}
