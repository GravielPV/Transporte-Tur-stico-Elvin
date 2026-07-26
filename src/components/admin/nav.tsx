"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Navegación del panel. Es cliente solo para poder marcar la sección actual:
 * sin esa marca, con seis secciones, es fácil perderse.
 *
 * Se renderiza dos veces —`desktop` dentro de la barra, `mobile` como tira
 * deslizable debajo— porque cada una ocupa un sitio distinto del encabezado.
 */

const LINKS = [
  { href: "/admin", label: "Resumen" },
  { href: "/admin/bookings", label: "Reservas" },
  { href: "/admin/calendar", label: "Calendario" },
  { href: "/admin/rates", label: "Tarifas" },
  { href: "/admin/vehicles", label: "Vehículos" },
  { href: "/admin/tours", label: "Excursiones" },
];

function isActive(pathname: string, href: string) {
  // "/admin" solo está activo en la portada; el resto también con subrutas.
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

export function AdminNav({
  pendingCount,
  variant,
}: {
  pendingCount: number;
  variant: "desktop" | "mobile";
}) {
  const pathname = usePathname();
  const isDesktop = variant === "desktop";

  return (
    <nav
      className={
        isDesktop
          ? "hidden gap-1 lg:flex"
          : "flex gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2 lg:hidden"
      }
    >
      {LINKS.map((link) => {
        const active = isActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={[
              "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg font-medium transition-colors",
              isDesktop ? "px-3 py-2 text-sm" : "px-3 py-1.5 text-sm",
              active
                ? "bg-sea-50 text-sea-800"
                : "text-slate-600 hover:bg-slate-100 hover:text-sea-800",
            ].join(" ")}
          >
            {link.label}
            {link.href === "/admin/bookings" && pendingCount > 0 && (
              <span
                aria-label={`${pendingCount} pendientes`}
                className="rounded-full bg-amber-500 px-1.5 text-xs font-bold tabular-nums text-white"
              >
                {pendingCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
