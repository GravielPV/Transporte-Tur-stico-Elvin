import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { alternatesFor, isLocale, type Locale } from "@/i18n/config";
import { site, whatsappLink } from "@/config/site";
import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale as Locale);
  return {
    title: dict.contact.title,
    description: dict.contact.subtitle,
    alternates: alternatesFor("contact", locale as Locale),
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale as Locale);

  // `site.email` vacío => no se muestra la fila del correo (mejor eso que
  // publicar una dirección inventada).
  const items = [
    {
      icon: WhatsAppIcon,
      label: dict.contact.whatsapp,
      value: site.whatsappDisplay,
      href: whatsappLink(dict.contact.defaultMessage),
    },
    ...(site.email
      ? [
          {
            icon: MailIcon,
            label: dict.contact.email,
            value: site.email,
            href: `mailto:${site.email}`,
          },
        ]
      : []),
    {
      icon: PhoneIcon,
      label: dict.contact.phone,
      value: site.whatsappDisplay,
      href: `tel:+${site.whatsapp}`,
    },
    { icon: MapPinIcon, label: dict.contact.address, value: site.address, href: site.googleMapsUrl },
    { icon: ClockIcon, label: dict.contact.hours, value: site.hours[locale as Locale], href: null },
  ];

  return (
    <div className="container-page py-16">
      <header className="max-w-2xl">
        <h1 className="section-title">{dict.contact.title}</h1>
        <p className="mt-3 text-lg text-slate-600">{dict.contact.subtitle}</p>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <ul className="space-y-4">
          {items.map(({ icon: Icon, label, value, href }) => {
            const content = (
              <>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sea-50 text-sea-700">
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-medium text-slate-500">{label}</span>
                  <span className="block font-semibold text-sea-950">{value}</span>
                </span>
              </>
            );

            return (
              <li key={label}>
                {href ? (
                  <a
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="card flex items-center gap-4 p-4 transition-colors hover:border-sea-300 hover:bg-sea-50/40"
                  >
                    {content}
                  </a>
                ) : (
                  <div className="card flex items-center gap-4 p-4">{content}</div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="overflow-hidden rounded-card border border-slate-200 bg-slate-100">
          {site.googleMapsEmbed ? (
            <iframe
              src={site.googleMapsEmbed}
              title="Google Maps"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full min-h-96 w-full border-0"
            />
          ) : (
            <div className="flex h-full min-h-96 flex-col items-center justify-center gap-3 p-8 text-center text-slate-500">
              <MapPinIcon className="h-8 w-8" />
              <p className="text-sm">{site.address}</p>
              <a
                href={site.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary mt-2"
              >
                {dict.reviews.cta}
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
