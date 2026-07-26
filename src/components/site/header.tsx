"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { alternatePath, locales, path, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { site } from "@/config/site";
import { CloseIcon, GlobeIcon, MenuIcon } from "@/components/icons";

export function Header({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const other: Locale = locale === "es" ? "en" : "es";

  const links = [
    { href: path("tours", locale), label: dict.nav.tours },
    { href: path("fleet", locale), label: dict.nav.fleet },
    { href: path("rates", locale), label: dict.nav.rates },
    { href: path("contact", locale), label: dict.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        {/* El icono del logo tiene fondo blanco, igual que la cabecera, así que
            encaja sin recortes. El nombre va en dos líneas como en el logo. */}
        <Link
          href={path("home", locale)}
          className="flex items-center gap-2.5"
          onClick={() => setOpen(false)}
          aria-label={site.name}
        >
          <Image
            src="/logo-icon.png"
            alt=""
            width={44}
            height={44}
            priority
            className="h-11 w-11 shrink-0 object-contain"
          />
          <span className="leading-none">
            <span className="block text-[0.66rem] font-semibold uppercase tracking-wide text-leaf-600">
              {site.brandTop}
            </span>
            <span className="block text-xl font-extrabold uppercase tracking-tight text-sea-800">
              {site.brandBottom}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-sea-50 hover:text-sea-800"
            >
              {link.label}
            </Link>
          ))}
          {/* Conmutador de idioma explícito: el visitante ve en qué idioma está
              y que existe el otro. El sitio siempre abre en español. */}
          <div className="ml-2 flex items-center rounded-full bg-slate-100 p-0.5">
            {locales.map((code) => (
              <Link
                key={code}
                href={code === locale ? pathname : alternatePath(pathname, code)}
                aria-current={code === locale ? "true" : undefined}
                className={[
                  "rounded-full px-2.5 py-1.5 text-xs font-bold transition-colors",
                  code === locale
                    ? "bg-white text-sea-800 shadow-sm"
                    : "text-slate-500 hover:text-sea-700",
                ].join(" ")}
              >
                {code.toUpperCase()}
              </Link>
            ))}
          </div>
          <Link href={path("booking", locale)} className="btn-primary ml-2">
            {dict.nav.bookNow}
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="rounded-lg p-2 text-slate-700 md:hidden"
          aria-expanded={open}
          aria-label="Menu"
        >
          {open ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <nav className="container-page flex flex-col gap-1 py-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-base font-medium text-slate-700 hover:bg-sea-50"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href={alternatePath(pathname, other)}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-3 text-base font-medium text-slate-700 hover:bg-sea-50"
            >
              <GlobeIcon className="h-5 w-5" />
              {dict.common.language}
            </Link>
            <Link
              href={path("booking", locale)}
              onClick={() => setOpen(false)}
              className="btn-primary mt-2"
            >
              {dict.nav.bookNow}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
