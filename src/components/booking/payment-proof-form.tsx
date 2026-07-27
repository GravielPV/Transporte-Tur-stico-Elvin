"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { submitPaymentProof } from "@/app/actions/payment";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { site } from "@/config/site";
import { CheckIcon } from "@/components/icons";

/**
 * Envío del comprobante de transferencia.
 *
 * El archivo viaja a una Server Action, no al Storage directamente: el bucket
 * de comprobantes es privado y no acepta escrituras anónimas.
 */
export function PaymentProofForm({
  code,
  token,
  dict,
  hasProof,
}: {
  code: string;
  token: string;
  dict: Dictionary;
  /** Ya hay un comprobante enviado: el botón pasa a «subir otro». */
  hasProof: boolean;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const t = dict.reservation.upload;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formData.set("code", code);
    formData.set("token", token);
    setError(null);

    startTransition(async () => {
      const result = await submitPaymentProof(formData);
      if (result.ok) {
        formRef.current?.reset();
        setFileName(null);
        // El estado de la reserva lo pinta el servidor: al refrescar, la
        // página pasa sola a "comprobante en revisión".
        router.refresh();
        return;
      }
      setError(t.errors[result.error]);
    });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="mt-5 space-y-4">
      <div>
        <label htmlFor="proof" className="field-label">
          {t.file}
        </label>
        <input
          id="proof"
          name="proof"
          type="file"
          required
          accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
          onChange={(event) => setFileName(event.target.files?.[0]?.name ?? null)}
          className="block w-full text-sm text-slate-600 file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-sea-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-sea-800 hover:file:bg-sea-100"
        />
        {fileName && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-leaf-700">
            <CheckIcon className="h-3.5 w-3.5" />
            {fileName}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="amount" className="field-label">
            {t.amount} ({site.currencySymbol})
          </label>
          <input
            id="amount"
            name="amount"
            type="number"
            step="0.01"
            min="0"
            inputMode="decimal"
            className="field"
          />
          <p className="mt-1 text-xs text-slate-500">{t.amountHint}</p>
        </div>
        <div>
          <label htmlFor="reference" className="field-label">
            {t.reference}
          </label>
          <input id="reference" name="reference" className="field" maxLength={60} />
          <p className="mt-1 text-xs text-slate-500">{t.referenceHint}</p>
        </div>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-primary w-full sm:w-auto">
        {pending ? t.submitting : hasProof ? t.replace : t.submit}
      </button>
    </form>
  );
}

/** Copia un dato al portapapeles: números de cuenta y enlaces largos. */
export function CopyButton({
  value,
  label,
  copiedLabel,
}: {
  value: string;
  label: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Navegador sin permiso de portapapeles: el dato está visible al lado,
      // así que siempre se puede seleccionar a mano.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100"
    >
      {copied ? (
        <>
          <CheckIcon className="h-3.5 w-3.5 text-leaf-600" />
          {copiedLabel}
        </>
      ) : (
        label
      )}
    </button>
  );
}
