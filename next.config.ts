import type { NextConfig } from "next";

/**
 * Las páginas viven en segmentos en inglés (`/[locale]/fleet`). Estas
 * reescrituras dan a la versión en español URLs propias (`/es/flota`) sin
 * duplicar archivos: mejor SEO local, un solo componente que mantener.
 * El mapeo debe coincidir con `routes` en src/i18n/config.ts.
 */
const spanishRoutes: Record<string, string> = {
  flota: "fleet",
  tarifas: "rates",
  reserva: "reservation",
  reservar: "booking",
  contacto: "contact",
  terminos: "terms",
};

const nextConfig: NextConfig = {
  async rewrites() {
    return Object.entries(spanishRoutes).flatMap(([es, en]) => [
      { source: `/es/${es}`, destination: `/es/${en}` },
      { source: `/es/${es}/:path*`, destination: `/es/${en}/:path*` },
    ]);
  },
  experimental: {
    // El cliente sube el screenshot de la transferencia a través de una Server
    // Action. El límite por defecto (1 MB) deja fuera cualquier captura de
    // móvil moderno; 6 MB es el mismo tope que aplica el bucket.
    serverActions: { bodySizeLimit: "6mb" },
  },
  images: {
    remotePatterns: [
      // Imágenes subidas al bucket `media` de Supabase Storage.
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
  },
};

export default nextConfig;
