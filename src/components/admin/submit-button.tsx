"use client";

import { useFormStatus } from "react-dom";
import { SpinnerIcon } from "@/components/icons";

/**
 * Botón de envío que se entera de que está enviando.
 *
 * Una Server Action tarda uno o dos segundos entre la red, la escritura y la
 * recarga de la página. Con un botón normal, en ese rato no pasa nada visible:
 * parece que no ha respondido y se vuelve a pulsar. Además de resultar
 * extraño, en un alta eso llega a crear registros duplicados.
 *
 * `useFormStatus` lee el estado del `<form>` que lo contiene —por eso el botón
 * tiene que ser un componente aparte, dentro del formulario—, así que aquí se
 * desactiva y se muestra el giro mientras dura el envío.
 */
export function SubmitButton({
  children,
  pendingLabel,
  className = "btn-primary",
}: {
  children: React.ReactNode;
  /** Texto durante el envío. Si se omite, se conserva el original. */
  pendingLabel?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={className}
    >
      {pending && <SpinnerIcon className="h-4 w-4 animate-spin" />}
      {pending ? (pendingLabel ?? children) : children}
    </button>
  );
}
