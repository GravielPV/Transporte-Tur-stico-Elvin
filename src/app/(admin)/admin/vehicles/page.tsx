import { createClient } from "@/lib/supabase/server";
import { deleteVehicle, saveVehicle } from "@/app/actions/admin";
import { site } from "@/config/site";
import { CATEGORY_LABEL } from "@/lib/labels";
import { FlashBanner } from "@/components/admin/ui";
import { ImageField } from "@/components/admin/image-field";
import { SubmitButton } from "@/components/admin/submit-button";
import { VEHICLE_CATEGORIES, type Vehicle } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Vehículos" };

export default async function AdminVehiclesPage({
  searchParams,
}: {
  searchParams: Promise<{ flash?: string }>;
}) {
  const { flash } = await searchParams;
  const supabase = await createClient();
  // Incluye los desactivados: el panel es la única forma de reactivarlos.
  const { data } = await supabase.from("vehicles").select("*").order("sort_order");
  const vehicles = (data ?? []) as Vehicle[];

  return (
    <div className="container-page py-8">
      <h1 className="text-2xl font-bold text-sea-950">Vehículos</h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-500">
        Añade un vehículo nuevo cuando amplíes la flota. Los desactivados dejan de aparecer en el
        sitio pero conservan su historial de reservas.
      </p>

      <FlashBanner flash={flash} />

      <details className="mt-8 rounded-card border border-slate-200 bg-white">
        <summary className="cursor-pointer px-6 py-4 font-semibold text-sea-800">
          + Añadir vehículo
        </summary>
        <div className="border-t border-slate-100 p-6">
          <VehicleForm />
        </div>
      </details>

      <ul className="mt-6 space-y-4">
        {vehicles.map((vehicle) => (
          <li key={vehicle.id} className="rounded-card border border-slate-200 bg-white">
            <details>
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-6 py-4">
                <span className="font-semibold text-slate-900">{vehicle.name}</span>
                <span className="flex items-center gap-2 text-sm text-slate-500">
                  {vehicle.capacity} pasajeros
                  <span
                    className={`badge ${vehicle.active ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}
                  >
                    {vehicle.active ? "Activo" : "Inactivo"}
                  </span>
                </span>
              </summary>
              <div className="border-t border-slate-100 p-6">
                <VehicleForm vehicle={vehicle} />
              </div>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}

function VehicleForm({ vehicle }: { vehicle?: Vehicle }) {
  return (
    <div className="space-y-4">
      <form action={saveVehicle} className="grid gap-4 sm:grid-cols-2">
        {vehicle && <input type="hidden" name="id" value={vehicle.id} />}

        <div className="sm:col-span-2">
          <label className="field-label">Nombre</label>
          <input name="name" required defaultValue={vehicle?.name} className="field" />
        </div>

        <div>
          <label className="field-label">Categoría</label>
          <select name="category" defaultValue={vehicle?.category ?? "suv"} className="field">
            {VEHICLE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_LABEL[category]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="field-label">Orden</label>
          <input
            name="sort_order"
            type="number"
            defaultValue={vehicle?.sort_order ?? 0}
            className="field"
          />
        </div>

        <div>
          <label className="field-label">Pasajeros</label>
          <input
            name="capacity"
            type="number"
            min={1}
            defaultValue={vehicle?.capacity ?? 4}
            className="field"
          />
        </div>

        <div>
          <label className="field-label">Maletas</label>
          <input
            name="luggage"
            type="number"
            min={0}
            defaultValue={vehicle?.luggage ?? 2}
            className="field"
          />
        </div>

        <div>
          <label className="field-label">Tarifa por día ({site.currencySymbol})</label>
          <input
            name="daily_rate"
            type="number"
            step="0.01"
            defaultValue={vehicle?.daily_rate ?? ""}
            className="field"
          />
        </div>

        <div>
          <label className="field-label">Tarifa base de traslado ({site.currencySymbol})</label>
          <input
            name="transfer_base_rate"
            type="number"
            step="0.01"
            defaultValue={vehicle?.transfer_base_rate ?? ""}
            className="field"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="field-label">Descripción (español)</label>
          <textarea
            name="description_es"
            rows={2}
            defaultValue={vehicle?.description_es ?? ""}
            className="field"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="field-label">Descripción (inglés)</label>
          <textarea
            name="description_en"
            rows={2}
            defaultValue={vehicle?.description_en ?? ""}
            className="field"
          />
        </div>

        <div className="sm:col-span-2">
          <ImageField
            name="image_url"
            defaultValue={vehicle?.image_url}
            folder="vehiculos"
            label="Foto del vehículo"
          />
        </div>

        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            name="active"
            defaultChecked={vehicle?.active ?? true}
            className="h-4 w-4 rounded border-slate-300"
          />
          Visible en el sitio
        </label>

        <div className="flex justify-end sm:col-span-2">
          <SubmitButton pendingLabel="Guardando…">
            {vehicle ? "Guardar cambios" : "Añadir vehículo"}
          </SubmitButton>
        </div>
      </form>

      {vehicle?.active && (
        <form action={deleteVehicle} className="border-t border-slate-100 pt-4">
          <input type="hidden" name="id" value={vehicle.id} />
          <SubmitButton
            pendingLabel="Desactivando…"
            className="inline-flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-700 hover:underline disabled:opacity-50"
          >
            Desactivar vehículo
          </SubmitButton>
        </form>
      )}
    </div>
  );
}
