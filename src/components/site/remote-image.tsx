import Image from "next/image";

/**
 * Imagen del catálogo, venga de donde venga.
 *
 * `next/image` solo acepta los hosts declarados en `next.config.ts` y, ante
 * cualquier otro, LANZA un error en tiempo de renderizado: una sola foto
 * pegada desde fuera tumbaba la portada y la página de excursiones con un 500.
 * Como el panel permite pegar la URL de una foto alojada en cualquier sitio,
 * eso no puede depender de que el cliente use solo Supabase.
 *
 * Así que: las fotos subidas al bucket pasan por el optimizador de Next
 * (redimensionado, WebP, lazy load); las de fuera se pintan con una etiqueta
 * `img` normal, sin optimizar pero sin romper nada.
 */

/** ¿Puede `next/image` optimizar esta URL? Debe coincidir con next.config.ts. */
function optimizable(src: string): boolean {
  try {
    const url = new URL(src);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".supabase.co") &&
      url.pathname.startsWith("/storage/v1/object/public/")
    );
  } catch {
    // No es una URL absoluta válida (por ejemplo una ruta relativa): que lo
    // resuelva next/image, que sí admite rutas del propio sitio.
    return src.startsWith("/");
  }
}

export function RemoteImage({
  src,
  alt,
  width,
  height,
  className,
  priority,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
}) {
  if (optimizable(src)) {
    return (
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={className}
        priority={priority}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={className}
    />
  );
}
