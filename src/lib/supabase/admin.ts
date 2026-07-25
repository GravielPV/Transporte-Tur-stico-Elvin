import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Cliente con service role: salta RLS.
 * SOLO puede usarse en el servidor (Server Actions / route handlers).
 * Se usa para crear reservas —la tabla `bookings` no acepta escritura pública—
 * y para leer disponibilidad incluyendo reservas ajenas.
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY en las variables de entorno");

  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
