"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { getBookingByToken } from "@/lib/bookings";

/**
 * Subida del comprobante de transferencia por parte del cliente.
 *
 * Pasa por el servidor y no directamente al Storage como las fotos del
 * catálogo: un comprobante lleva el nombre y el número de cuenta de quien
 * paga, así que el bucket es privado y no tiene ninguna policy para
 * anónimos. Aquí se comprueba código + token y se escribe con `service_role`.
 */

const MAX_BYTES = 6 * 1024 * 1024;
const ACCEPTED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "application/pdf",
]);

const EXTENSION: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "application/pdf": "pdf",
};

export type ProofResult =
  | { ok: true }
  | {
      ok: false;
      error: "not_found" | "closed" | "no_file" | "too_large" | "bad_type" | "server";
    };

export async function submitPaymentProof(formData: FormData): Promise<ProofResult> {
  const code = String(formData.get("code") ?? "").trim();
  const token = String(formData.get("token") ?? "").trim();

  const booking = await getBookingByToken(code, token);
  if (!booking) return { ok: false, error: "not_found" };

  // Una reserva cancelada, ya cumplida o con el pago dado por bueno no admite
  // comprobantes nuevos: solo generaría confusión en el panel.
  if (
    booking.status === "cancelled" ||
    booking.status === "completed" ||
    booking.payment_status === "verified"
  ) {
    return { ok: false, error: "closed" };
  }

  const file = formData.get("proof");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "no_file" };
  if (file.size > MAX_BYTES) return { ok: false, error: "too_large" };
  if (!ACCEPTED.has(file.type)) return { ok: false, error: "bad_type" };

  try {
    const supabase = createAdminClient();
    const path = `${booking.code}/${Date.now()}.${EXTENSION[file.type]}`;

    const { error: uploadError } = await supabase.storage
      .from("payment-proofs")
      .upload(path, file, { contentType: file.type, upsert: false });

    if (uploadError) throw uploadError;

    const amountRaw = String(formData.get("amount") ?? "").trim();
    const amount = amountRaw ? Number(amountRaw) : null;

    const { error } = await supabase
      .from("bookings")
      .update({
        payment_status: "proof_submitted",
        payment_proof_path: path,
        payment_proof_uploaded_at: new Date().toISOString(),
        amount_paid: amount !== null && Number.isFinite(amount) && amount > 0 ? amount : null,
        payment_reference: String(formData.get("reference") ?? "").trim() || null,
        // Un comprobante rechazado que se vuelve a subir empieza de cero: el
        // motivo anterior ya no aplica.
        payment_note: null,
      })
      .eq("id", booking.id);

    if (error) throw error;

    // El panel es dinámico, pero al revalidar la portada el contador de
    // comprobantes por revisar se actualiza sin esperar.
    revalidatePath("/admin", "layout");
    return { ok: true };
  } catch (error) {
    console.error("[payment] submitPaymentProof", error);
    return { ok: false, error: "server" };
  }
}
