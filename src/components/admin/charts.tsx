import { formatDateShort, weekday } from "@/lib/dates";
import { STATUS_LABEL } from "@/lib/labels";
import type { DailyCount } from "@/lib/admin-stats";
import type { BookingStatus } from "@/lib/types";

/* --------------------------------------------------------------------------
   Gráficos del panel. Son HTML y CSS: sin librería de charts, sin JavaScript
   en el cliente y sin peso añadido al bundle.

   Los cuatro colores de estado pasan las comprobaciones de daltonismo
   (separación ΔE en protanopia/deuteranopia/tritanopia sobre fondo claro).
   El «completada» usa el azul de la marca en vez de un gris: un gris junto al
   ámbar y al verde se pierde para quien no distingue esos tonos. Además cada
   segmento lleva su etiqueta escrita, así que el color nunca es el único dato.
   -------------------------------------------------------------------------- */

const STATUS_COLOR: Record<BookingStatus, string> = {
  pending: "#f59e0b",
  confirmed: "#059669",
  completed: "#7178c4",
  cancelled: "#dc2626",
};

const STATUS_ORDER: BookingStatus[] = ["pending", "confirmed", "completed", "cancelled"];

/**
 * Solicitudes recibidas por día. Una sola serie, así que no lleva leyenda: el
 * título ya dice qué se está mirando. Solo se etiqueta el día más alto —
 * poner un número sobre cada barra convierte el gráfico en una tabla fea.
 */
export function RequestsChart({ data }: { data: DailyCount[] }) {
  const max = Math.max(1, ...data.map((point) => point.count));
  const peak = data.reduce((best, point) => (point.count > best.count ? point : best), data[0]);
  const total = data.reduce((sum, point) => sum + point.count, 0);

  return (
    <div className="px-5 py-5">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-sm text-slate-500">
          <span className="font-semibold text-slate-800">{total}</span> solicitudes en 30 días
        </p>
        <p className="text-xs text-slate-400">máximo {max}/día</p>
      </div>

      {/* Línea del máximo: referencia discreta, por detrás de las barras. */}
      <div className="relative mt-4 h-36">
        <div className="absolute inset-x-0 top-0 border-t border-dashed border-slate-200" />
        <ol className="flex h-full items-end gap-[3px]">
          {data.map((point) => {
            const height = (point.count / max) * 100;
            const isWeekend = weekday(point.date) === 0 || weekday(point.date) === 6;
            return (
              <li
                key={point.date}
                className="group relative flex h-full flex-1 items-end"
                title={`${formatDateShort(point.date, "es")}: ${point.count}`}
              >
                {isWeekend && <span className="absolute inset-0 rounded-sm bg-slate-50" />}
                <span
                  className="relative w-full rounded-t bg-sea-600 transition-colors group-hover:bg-sea-800"
                  style={{ height: `${Math.max(height, point.count > 0 ? 4 : 0)}%` }}
                />
                {/* Tooltip sin JavaScript. */}
                <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-sea-950 px-2 py-1 text-xs font-medium text-white group-hover:block">
                  {formatDateShort(point.date, "es")} · {point.count}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mt-2 flex justify-between text-xs text-slate-400">
        <span>{formatDateShort(data[0].date, "es")}</span>
        {peak.count > 0 && (
          <span className="font-medium text-sea-700">
            Pico: {formatDateShort(peak.date, "es")} ({peak.count})
          </span>
        )}
        <span>{formatDateShort(data[data.length - 1].date, "es")}</span>
      </div>

      {/* Alternativa en tabla: el gráfico no puede ser la única vía al dato. */}
      <details className="mt-3">
        <summary className="cursor-pointer text-xs font-medium text-slate-500 hover:text-sea-700">
          Ver los datos en tabla
        </summary>
        <div className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-slate-100">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 text-slate-500">
              <tr>
                <th scope="col" className="px-3 py-1.5 font-medium">
                  Día
                </th>
                <th scope="col" className="px-3 py-1.5 text-right font-medium">
                  Solicitudes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data
                .filter((point) => point.count > 0)
                .map((point) => (
                  <tr key={point.date}>
                    <td className="px-3 py-1.5 text-slate-600">
                      {formatDateShort(point.date, "es")}
                    </td>
                    <td className="px-3 py-1.5 text-right tabular-nums text-slate-800">
                      {point.count}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

/**
 * Reparto de reservas por estado. Barra apilada con separación de 2 px entre
 * segmentos, y leyenda con el nombre y la cifra de cada uno.
 */
export function StatusMeter({ counts }: { counts: Record<BookingStatus, number> }) {
  const total = STATUS_ORDER.reduce((sum, status) => sum + counts[status], 0);

  if (total === 0) {
    return <p className="px-5 py-10 text-center text-sm text-slate-500">Todavía no hay reservas.</p>;
  }

  return (
    <div className="px-5 py-5">
      <div className="flex h-3 gap-0.5 overflow-hidden rounded-full">
        {STATUS_ORDER.filter((status) => counts[status] > 0).map((status) => (
          <span
            key={status}
            className="first:rounded-l-full last:rounded-r-full"
            style={{
              width: `${(counts[status] / total) * 100}%`,
              backgroundColor: STATUS_COLOR[status],
            }}
            title={`${STATUS_LABEL[status]}: ${counts[status]}`}
          />
        ))}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3">
        {STATUS_ORDER.map((status) => (
          <div key={status} className="flex items-center gap-2">
            <span
              aria-hidden
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: STATUS_COLOR[status] }}
            />
            <dt className="text-sm text-slate-600">{STATUS_LABEL[status]}</dt>
            <dd className="ml-auto text-sm font-semibold tabular-nums text-slate-900">
              {counts[status]}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Días ocupados por vehículo en los próximos 30. Barras horizontales. */
export function VehicleLoad({ data }: { data: { name: string; days: number }[] }) {
  if (data.length === 0) {
    return (
      <p className="px-5 py-10 text-center text-sm text-slate-500">
        Ningún vehículo tiene servicios asignados en los próximos 30 días.
      </p>
    );
  }

  const max = Math.max(...data.map((row) => row.days));

  return (
    <ul className="space-y-3 px-5 py-5">
      {data.map((row) => (
        <li key={row.name}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate text-slate-700">{row.name}</span>
            <span className="shrink-0 tabular-nums text-slate-500">
              {row.days} {row.days === 1 ? "día" : "días"}
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-sea-600"
              style={{ width: `${(row.days / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
