import { createClient } from "@/lib/supabase/server";
import { deleteRoute, saveRoute } from "@/app/actions/admin";
import { site } from "@/config/site";
import { formatMoney } from "@/lib/format";
import { CATEGORY_LABEL } from "@/lib/labels";
import { FlashBanner } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/submit-button";
import { VEHICLE_CATEGORIES, routeFromPrice, type TransferRoute } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Tarifas" };

export default async function AdminRatesPage({
  searchParams,
}: {
  searchParams: Promise<{ flash?: string }>;
}) {
  const { flash } = await searchParams;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("transfer_routes")
    .select("*")
    .order("sort_order", { ascending: true });

  const routes = (data ?? []) as TransferRoute[];

  // La tabla es nueva: si la migración todavía no se ha ejecutado, el panel lo
  // dice en vez de mostrar una lista vacía sin explicación.
  const tableMissing = error?.code === "42P01";

  return (
    <div className="container-page py-8">
      <h1 className="text-2xl font-bold text-sea-950">Tarifas de traslado</h1>
      <p className="mt-1 max-w-3xl text-sm text-slate-500">
        Los precios que ve el cliente en la página de tarifas y en la portada. Cada ruta lleva un
        precio por tipo de vehículo; deja en blanco los que no ofrezcas en esa ruta y no
        aparecerán. Las <strong>destacadas</strong> son las que salen en la página principal.
      </p>

      <FlashBanner flash={flash} />

      {tableMissing && (
        <div className="mt-6 rounded-card border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          <p className="font-semibold">Falta un paso en la base de datos</p>
          <p className="mt-1">
            La tabla <code className="font-mono">transfer_routes</code> todavía no existe. Abre
            Supabase → SQL Editor y ejecuta el archivo{" "}
            <code className="font-mono">supabase/migrations/2026-07-26-transfer-routes.sql</code>{" "}
            del repositorio. Hasta entonces la sección de tarifas no aparece en el sitio.
          </p>
        </div>
      )}

      {error && !tableMissing && (
        <p className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          No se pudieron cargar las tarifas: {error.message}
        </p>
      )}

      <details className="mt-8 rounded-card border border-slate-200 bg-white">
        <summary className="cursor-pointer px-6 py-4 font-semibold text-sea-800">
          + Añadir ruta
        </summary>
        <div className="border-t border-slate-100 p-6">
          <RouteForm />
        </div>
      </details>

      {routes.length > 0 && (
        <ul className="mt-6 space-y-4">
          {routes.map((route) => {
            const from = routeFromPrice(route);
            return (
              <li key={route.id} className="rounded-card border border-slate-200 bg-white">
                <details>
                  <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-6 py-4">
                    <span className="font-semibold text-slate-900">
                      {route.origin} → {route.destination}
                    </span>
                    <span className="flex items-center gap-2 text-sm text-slate-500">
                      {from !== null && <>desde {formatMoney(from, "es")}</>}
                      {route.featured && (
                        <span className="badge bg-sand-100 text-sand-800">Destacada</span>
                      )}
                      <span
                        className={`badge ${
                          route.active
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {route.active ? "Visible" : "Oculta"}
                      </span>
                    </span>
                  </summary>
                  <div className="border-t border-slate-100 p-6">
                    <RouteForm route={route} />
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}

      {routes.length === 0 && !error && (
        <p className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center text-slate-500">
          Todavía no hay tarifas publicadas. Añade la primera ruta arriba.
        </p>
      )}
    </div>
  );
}

function RouteForm({ route }: { route?: TransferRoute }) {
  return (
    <div className="space-y-4">
      <form action={saveRoute} className="grid gap-4 sm:grid-cols-2">
        {route && <input type="hidden" name="id" value={route.id} />}

        <div>
          <label className="field-label">Origen</label>
          <input
            name="origin"
            required
            defaultValue={route?.origin}
            placeholder="Aeropuerto de Punta Cana (PUJ)"
            className="field"
          />
        </div>

        <div>
          <label className="field-label">Destino</label>
          <input
            name="destination"
            required
            defaultValue={route?.destination}
            placeholder="Bávaro / Punta Cana"
            className="field"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:col-span-2 sm:grid-cols-4">
          {VEHICLE_CATEGORIES.map((category) => (
            <div key={category}>
              <label className="field-label">
                {CATEGORY_LABEL[category]} ({site.currencySymbol})
              </label>
              <input
                name={`price_${category}`}
                type="number"
                step="0.01"
                min="0"
                defaultValue={route?.[`price_${category}` as const] ?? ""}
                className="field"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4 sm:col-span-2">
          <div>
            <label className="field-label">Distancia (km)</label>
            <input
              name="distance_km"
              type="number"
              min="0"
              defaultValue={route?.distance_km ?? ""}
              className="field"
            />
          </div>
          <div>
            <label className="field-label">Duración (min)</label>
            <input
              name="duration_minutes"
              type="number"
              min="0"
              defaultValue={route?.duration_minutes ?? ""}
              className="field"
            />
          </div>
          <div>
            <label className="field-label">Orden</label>
            <input
              name="sort_order"
              type="number"
              defaultValue={route?.sort_order ?? 0}
              className="field"
            />
          </div>
        </div>

        <div>
          <label className="field-label">Nota (español)</label>
          <input
            name="note_es"
            defaultValue={route?.note_es ?? ""}
            placeholder="Incluye 60 minutos de espera sin costo."
            className="field"
          />
        </div>

        <div>
          <label className="field-label">Nota (inglés)</label>
          <input
            name="note_en"
            defaultValue={route?.note_en ?? ""}
            placeholder="Includes 60 minutes of free waiting time."
            className="field"
          />
        </div>

        <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              name="active"
              defaultChecked={route?.active ?? true}
              className="h-4 w-4 rounded border-slate-300"
            />
            Visible en el sitio
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={route?.featured ?? false}
              className="h-4 w-4 rounded border-slate-300"
            />
            Destacada en la portada
          </label>

          <SubmitButton pendingLabel="Guardando…" className="btn-primary ml-auto">
            {route ? "Guardar cambios" : "Añadir ruta"}
          </SubmitButton>
        </div>
      </form>

      {route && (
        <form action={deleteRoute} className="border-t border-slate-100 pt-4">
          <input type="hidden" name="id" value={route.id} />
          <SubmitButton
            pendingLabel="Eliminando…"
            className="inline-flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-700 hover:underline disabled:opacity-50"
          >
            Eliminar esta ruta
          </SubmitButton>
        </form>
      )}
    </div>
  );
}
