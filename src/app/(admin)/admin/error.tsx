"use client";

import { useEffect } from "react";

/**
 * Red de seguridad del panel.
 *
 * Sin esto, cuando una Server Action falla, React no pinta nada: el cliente
 * pulsa «Guardar cambios», no ocurre absolutamente nada y no hay forma de
 * saber por qué. Es lo que pasa, por ejemplo, cuando la pestaña lleva abierta
 * desde antes de un despliegue: los identificadores de las acciones cambian
 * con cada build, así que el navegador envía uno que el servidor ya no
 * reconoce y la petición muere en silencio.
 *
 * Aquí ese caso se convierte en un mensaje con un botón de recargar, que es
 * justo lo que lo resuelve.
 */
export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[admin] error no controlado", error);
  }, [error]);

  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-lg rounded-card border border-amber-300 bg-amber-50 p-8 text-center">
        <h1 className="text-xl font-bold text-amber-900">No se pudo completar la acción</h1>
        <p className="mt-3 text-sm leading-relaxed text-amber-900/90">
          Casi siempre es porque la página llevaba abierta desde antes de una actualización del
          sitio. <strong>Recarga y vuelve a intentarlo</strong>; tus datos no se han perdido.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            Recargar la página
          </button>
          <button type="button" onClick={reset} className="btn-secondary">
            Reintentar
          </button>
        </div>

        {error.digest && (
          <p className="mt-6 font-mono text-xs text-amber-900/60">
            Referencia del error: {error.digest}
          </p>
        )}
      </div>
    </div>
  );
}
