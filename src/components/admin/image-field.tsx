"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/**
 * Campo de foto con subida directa a Supabase Storage.
 *
 * Antes había que subir la imagen a mano en el panel de Supabase, copiar la
 * URL pública y pegarla aquí. Ahora el archivo va del navegador al bucket
 * `media` y el campo se rellena solo; el `input` oculto es lo que acaba
 * viajando en el formulario, así que la server action no cambia.
 *
 * La subida se hace desde el navegador (no por la server action) para no
 * meter el archivo entero en el cuerpo del POST.
 */

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export function ImageField({
  name,
  defaultValue,
  folder,
  label = "Foto",
}: {
  name: string;
  defaultValue?: string | null;
  folder: string;
  label?: string;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED.includes(file.type)) {
      setError("Formato no admitido. Usa JPG, PNG o WebP.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("La imagen pesa más de 5 MB. Redúcela antes de subirla.");
      return;
    }

    setBusy(true);
    setError(null);

    const supabase = createClient();
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
    // Nombre aleatorio: dos fotos llamadas "IMG_1234.jpg" no se pisan entre sí.
    const path = `${folder}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("media")
      .upload(path, file, { cacheControl: "31536000", upsert: false });

    if (uploadError) {
      console.error("[admin] subida de imagen", uploadError);
      setError(
        "No se pudo subir la imagen. Comprueba que el bucket «media» existe en Supabase.",
      );
      setBusy(false);
      return;
    }

    const { data } = supabase.storage.from("media").getPublicUrl(path);
    setUrl(data.publicUrl);
    setBusy(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div>
      <span className="field-label">{label}</span>
      <input type="hidden" name={name} value={url} />

      <div className="flex flex-wrap items-start gap-4">
        {url ? (
          // <img> y no next/image: la URL puede apuntar a cualquier host si el
          // cliente pega una de fuera, y next/image solo admite los declarados
          // en next.config.ts.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt=""
            className="h-24 w-40 shrink-0 rounded-lg border border-slate-200 object-cover"
          />
        ) : (
          <div className="grid h-24 w-40 shrink-0 place-items-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-400">
            Sin foto
          </div>
        )}

        <div className="min-w-56 flex-1 space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED.join(",")}
            onChange={handleFile}
            disabled={busy}
            className="block w-full text-sm text-slate-600 file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-sea-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-sea-800 hover:file:bg-sea-100"
          />
          <input
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="…o pega aquí la URL de una foto"
            className="field py-2 text-xs"
          />
          {busy && <p className="text-xs text-slate-500">Subiendo…</p>}
          {url && !busy && (
            <button
              type="button"
              onClick={() => setUrl("")}
              className="text-xs font-medium text-red-600 hover:underline"
            >
              Quitar foto
            </button>
          )}
          {error && <p className="text-xs text-red-600">{error}</p>}
          <p className="text-xs text-slate-400">
            Recomendado: JPG de 1200×675 px, menos de 300 KB.
          </p>
        </div>
      </div>
    </div>
  );
}
