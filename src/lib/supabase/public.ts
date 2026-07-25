import { createClient } from "@supabase/supabase-js";

/**
 * Cliente anónimo SIN cookies, para el catálogo público (vehículos, tours).
 *
 * Usar aquí el cliente con cookies convertiría todas las páginas del sitio en
 * dinámicas y las sacaría del caché: estas lecturas son idénticas para todo el
 * mundo, así que se pueden prerenderizar y revalidar con ISR.
 */
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
