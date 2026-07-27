import "server-only";
import { createClient } from "@/lib/supabase/server";

/**
 * URLs firmadas de los comprobantes de pago.
 *
 * El bucket `payment-proofs` es privado —un comprobante lleva los datos
 * bancarios del cliente—, así que no hay URL pública que enseñar. Se firman
 * enlaces de vida corta con la sesión del panel: la policy de Storage solo deja
 * leer a usuarios autenticados, de modo que si alguien saltara el middleware,
 * Supabase seguiría negando el acceso.
 */

const EXPIRES_SECONDS = 60 * 60; // una hora: dura una sesión de trabajo

export async function signProofUrls(paths: string[]): Promise<Map<string, string>> {
  const unicos = [...new Set(paths.filter(Boolean))];
  if (unicos.length === 0) return new Map();

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.storage
      .from("payment-proofs")
      .createSignedUrls(unicos, EXPIRES_SECONDS);

    if (error) throw error;

    const map = new Map<string, string>();
    for (const item of data ?? []) {
      if (item.signedUrl && item.path) map.set(item.path, item.signedUrl);
    }
    return map;
  } catch (error) {
    // Sin enlace firmado la ficha muestra un aviso, pero la lista de reservas
    // no se cae por no poder pintar una imagen.
    console.error("[proofs] signProofUrls", error);
    return new Map();
  }
}
