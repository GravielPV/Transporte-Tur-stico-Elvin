import { createPublicClient } from "@/lib/supabase/public";
import type { Tour, TransferRoute, Vehicle } from "@/lib/types";

/**
 * Lecturas públicas del catálogo. Usan la clave anónima, así que las policies
 * de RLS ya filtran los registros inactivos.
 *
 * Si Supabase no está configurado todavía (o falla), devolvemos listas vacías:
 * el sitio sigue en pie mostrando el estado "vacío" en vez de un error 500.
 */

export async function getVehicles(): Promise<Vehicle[]> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .eq("active", true)
      .order("sort_order", { ascending: true });

    if (error) throw error;
    return (data ?? []) as Vehicle[];
  } catch (error) {
    console.error("[queries] getVehicles", error);
    return [];
  }
}

export async function getTours(): Promise<Tour[]> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("tours")
      .select("*")
      .eq("active", true)
      .order("sort_order", { ascending: true });

    if (error) throw error;
    return (data ?? []) as Tour[];
  } catch (error) {
    console.error("[queries] getTours", error);
    return [];
  }
}

/**
 * Tarifas de traslado. Si la tabla todavía no existe (la migración
 * `supabase/migrations/2026-07-26-transfer-routes.sql` no se ha ejecutado),
 * devuelve lista vacía y el sitio oculta la sección en lugar de romperse.
 */
export async function getTransferRoutes(): Promise<TransferRoute[]> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("transfer_routes")
      .select("*")
      .eq("active", true)
      .order("sort_order", { ascending: true });

    if (error) throw error;
    return (data ?? []) as TransferRoute[];
  } catch (error) {
    console.error("[queries] getTransferRoutes", error);
    return [];
  }
}

export async function getTourBySlug(slug: string): Promise<Tour | null> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("tours")
      .select("*")
      .eq("slug", slug)
      .eq("active", true)
      .maybeSingle();

    if (error) throw error;
    return (data as Tour) ?? null;
  } catch (error) {
    console.error("[queries] getTourBySlug", error);
    return null;
  }
}
