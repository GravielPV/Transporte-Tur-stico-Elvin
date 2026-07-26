import Image from "next/image";
import Link from "next/link";
import { path, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { site, whatsappLink } from "@/config/site";
import { LockIcon, MailIcon, MapPinIcon, WhatsAppIcon } from "@/components/icons";

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <footer className="mt-24 bg-sea-950 text-sea-100">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          {/* El logo tiene fondo blanco sólido (y el autobús es blanco, así que
              no se puede recortar el fondo sin agujerearlo): sobre el pie
              oscuro va dentro de una tarjeta blanca, como una placa. */}
          <div className="inline-block rounded-xl bg-white p-3">
            <Image
              src="/logo.png"
              alt={site.legalName}
              width={421}
              height={500}
              className="h-24 w-auto object-contain"
            />
          </div>
          <p className="mt-4 max-w-xs text-sm text-sea-300">{site.tagline[locale]}</p>
          <a
            href={whatsappLink(dict.contact.defaultMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1fb757]"
          >
            <WhatsAppIcon className="h-4 w-4" />
            {site.whatsappDisplay}
          </a>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-sea-400">
            {dict.footer.services}
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href={path("tours", locale)} className="hover:text-white">
                {dict.services.tour.title}
              </Link>
            </li>
            <li>
              <Link href={path("fleet", locale)} className="hover:text-white">
                {dict.services.daily_rental.title}
              </Link>
            </li>
            <li>
              <Link href={path("booking", locale)} className="hover:text-white">
                {dict.services.transfer.title}
              </Link>
            </li>
            <li>
              <Link href={path("rates", locale)} className="hover:text-white">
                {dict.nav.rates}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-sea-400">
            {dict.footer.company}
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href={path("contact", locale)} className="hover:text-white">
                {dict.nav.contact}
              </Link>
            </li>
            <li>
              <Link href={path("terms", locale)} className="hover:text-white">
                {dict.nav.terms}
              </Link>
            </li>
            <li>
              <a
                href={site.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                Google Maps
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-sea-400">
            {dict.contact.title}
          </p>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-sea-400" />
              {site.address}
            </li>
            {site.email && (
              <li className="flex items-start gap-2">
                <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-sea-400" />
                <a href={`mailto:${site.email}`} className="hover:text-white">
                  {site.email}
                </a>
              </li>
            )}
            <li className="text-sea-300">{site.hours[locale]}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-sea-900">
        {/* El botón flotante de WhatsApp vive en la esquina inferior derecha
            (fixed): sin este hueco taparía el RNC y, sobre todo, dejaría el
            acceso al panel imposible de pulsar. */}
        <div className="container-page flex flex-col gap-2 pb-24 pt-6 text-xs text-sea-400 sm:flex-row sm:items-center sm:justify-between sm:pb-6 sm:pr-24">
          <p>
            © {new Date().getFullYear()} {site.legalName}. {dict.footer.rights}
          </p>
          <div className="flex items-center gap-4">
            <p>
              {dict.footer.rnc}: {site.rnc}
            </p>

            {/* Acceso al panel: discreto a propósito —el visitante no tiene por
                qué verlo— pero no es un secreto de seguridad. Lo que protege el
                panel es el login de Supabase y RLS, no lo escondido del enlace. */}
            <Link
              href="/admin"
              rel="nofollow"
              title={dict.footer.adminPanel}
              aria-label={dict.footer.adminPanel}
              className="text-sea-800 opacity-40 transition-opacity hover:text-sea-200 hover:opacity-100 focus-visible:opacity-100"
            >
              <LockIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
