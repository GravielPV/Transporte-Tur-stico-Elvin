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
  images: {
    remotePatterns: [
      // Imágenes subidas al bucket `media` de Supabase Storage.
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
  },
};

export default nextConfig;
