import { createClient } from "@/lib/supabase/server";
import { deleteTour, saveTour } from "@/app/actions/admin";
import { site } from "@/config/site";
import { FlashBanner } from "@/components/admin/ui";
import { ImageField } from "@/components/admin/image-field";
import { SubmitButton } from "@/components/admin/submit-button";
import type { Tour } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Excursiones" };

export default async function AdminToursPage({
  searchParams,
}: {
  searchParams: Promise<{ flash?: string }>;
}) {
  const { flash } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("tours").select("*").order("sort_order");
  const tours = (data ?? []) as Tour[];

  return (
    <div className="container-page py-8">
      <h1 className="text-2xl font-bold text-sea-950">Excursiones</h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-500">
        Cada excursión tiene su propia página y aparece en el formulario de reservas.
      </p>

      <FlashBanner flash={flash} />

      <details className="mt-8 rounded-card border border-slate-200 bg-white">
        <summary className="cursor-pointer px-6 py-4 font-semibold text-sea-800">
          + Añadir excursión
        </summary>
        <div className="border-t border-slate-100 p-6">
          <TourForm />
        </div>
      </details>

      <ul className="mt-6 space-y-4">
        {tours.map((tour) => (
          <li key={tour.id} className="rounded-card border border-slate-200 bg-white">
            <details>
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-6 py-4">
                <span className="font-semibold text-slate-900">{tour.title_es}</span>
                <span className="flex items-center gap-2 text-sm text-slate-500">
                  {tour.location}
                  <span
                    className={`badge ${tour.active ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}
                  >
                    {tour.active ? "Activa" : "Inactiva"}
                  </span>
                </span>
              </summary>
              <div className="border-t border-slate-100 p-6">
                <TourForm tour={tour} />
              </div>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TourForm({ tour }: { tour?: Tour }) {
  return (
    <div className="space-y-4">
      <form action={saveTour} className="grid gap-4 sm:grid-cols-2">
        {tour && <input type="hidden" name="id" value={tour.id} />}

        <div>
          <label className="field-label">Título (español)</label>
          <input name="title_es" required defaultValue={tour?.title_es} className="field" />
        </div>
        <div>
          <label className="field-label">Título (inglés)</label>
          <input name="title_en" defaultValue={tour?.title_en} className="field" />
        </div>

        <div>
          <label className="field-label">Ubicación</label>
          <input
            name="location"
            defaultValue={tour?.location ?? ""}
            placeholder="La Romana"
            className="field"
          />
        </div>
        <div>
          <label className="field-label">Orden</label>
          <input
            name="sort_order"
            type="number"
            defaultValue={tour?.sort_order ?? 0}
            className="field"
          />
        </div>

        <div>
          <label className="field-label">Duración (horas)</label>
          <input
            name="duration_hours"
            type="number"
            step="0.5"
            defaultValue={tour?.duration_hours ?? ""}
            className="field"
          />
        </div>
        <div>
          <label className="field-label">Precio por persona ({site.currencySymbol})</label>
          <input
            name="price_per_person"
            type="number"
            step="0.01"
            defaultValue={tour?.price_per_person ?? ""}
            className="field"
          />
        </div>

        <div>
          <label className="field-label">Mínimo de personas</label>
          <input
            name="min_people"
            type="number"
            min={1}
            defaultValue={tour?.min_people ?? 1}
            className="field"
          />
        </div>
        <div className="sm:col-span-2">
          <ImageField
            name="image_url"
            defaultValue={tour?.image_url}
            folder="excursiones"
            label="Foto de la excursión"
          />
        </div>

        <div>
          <label className="field-label">Resumen (español)</label>
          <textarea
            name="summary_es"
            rows={2}
            defaultValue={tour?.summary_es ?? ""}
            className="field"
          />
        </div>
        <div>
          <label className="field-label">Resumen (inglés)</label>
          <textarea
            name="summary_en"
            rows={2}
            defaultValue={tour?.summary_en ?? ""}
            className="field"
          />
        </div>

        <div>
          <label className="field-label">Descripción (español)</label>
          <textarea
            name="description_es"
            rows={4}
            defaultValue={tour?.description_es ?? ""}
            className="field"
          />
        </div>
        <div>
          <label className="field-label">Descripción (inglés)</label>
          <textarea
            name="description_en"
            rows={4}
            defaultValue={tour?.description_en ?? ""}
            className="field"
          />
        </div>

        <div>
          <label className="field-label">Incluye — español (una línea por punto)</label>
          <textarea
            name="includes_es"
            rows={4}
            defaultValue={tour?.includes_es?.join("\n") ?? ""}
            className="field"
          />
        </div>
        <div>
          <label className="field-label">Incluye — inglés (una línea por punto)</label>
          <textarea
            name="includes_en"
            rows={4}
            defaultValue={tour?.includes_en?.join("\n") ?? ""}
            className="field"
          />
        </div>

        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            name="active"
            defaultChecked={tour?.active ?? true}
            className="h-4 w-4 rounded border-slate-300"
          />
          Visible en el sitio
        </label>

        <div className="flex justify-end sm:col-span-2">
          <SubmitButton pendingLabel="Guardando…">
            {tour ? "Guardar cambios" : "Añadir excursión"}
          </SubmitButton>
        </div>
      </form>

      {tour?.active && (
        <form action={deleteTour} className="border-t border-slate-100 pt-4">
          <input type="hidden" name="id" value={tour.id} />
          <SubmitButton
            pendingLabel="Desactivando…"
            className="inline-flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-700 hover:underline disabled:opacity-50"
          >
            Desactivar excursión
          </SubmitButton>
        </form>
      )}
    </div>
  );
}
