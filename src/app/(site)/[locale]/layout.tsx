import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { notFound } from "next/navigation";
import "@/app/globals.css";

import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { WhatsAppFloat } from "@/components/site/whatsapp-float";
import { getDictionary } from "@/i18n";
import { isLocale, locales, type Locale } from "@/i18n/config";
import { site } from "@/config/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};

  const title = `${site.name} — ${site.tagline[locale]}`;
  const description =
    locale === "es"
      ? `Reserva en línea traslados al aeropuerto, excursiones y vehículos con chofer en República Dominicana. Confirmación por WhatsApp, precio cerrado y choferes locales.`
      : `Book airport transfers, excursions and chauffeured vehicles in the Dominican Republic online. WhatsApp confirmation, fixed prices and local drivers.`;

  return {
    metadataBase: new URL(site.url),
    title: { default: title, template: `%s | ${site.name}` },
    description,
    alternates: {
      canonical: `/${locale}`,
      languages: { es: "/es", en: "/en", "x-default": "/es" },
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: locale === "es" ? "es_DO" : "en_US",
      title,
      description,
      url: `/${locale}`,
      // Declarado a mano: al definir `openGraph` aquí, Next ya no añade solo
      // la imagen de `opengraph-image.png`. Es la vista previa que se ve al
      // compartir el enlace por WhatsApp, el canal principal del negocio.
      images: [
        { url: "/opengraph-image.png", width: 1200, height: 630, alt: site.legalName },
      ],
    },
    twitter: { card: "summary_large_image", images: ["/opengraph-image.png"] },
    robots: { index: true, follow: true },
  };
}

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const typedLocale = locale as Locale;
  const dict = getDictionary(typedLocale);

  return (
    <html lang={typedLocale} className={inter.variable}>
      <body className="flex min-h-screen flex-col bg-white font-sans text-slate-800">
        <Header locale={typedLocale} dict={dict} />
        <main className="flex-1">{children}</main>
        <Footer locale={typedLocale} dict={dict} />
        <WhatsAppFloat message={dict.contact.defaultMessage} label={dict.contact.writeUs} />
        <script
          type="application/ld+json"
          // Datos estructurados: ayudan a que Google muestre el negocio con
          // teléfono, horario y valoración en los resultados de búsqueda.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "TouristInformationCenter",
              name: site.legalName,
              description: site.tagline[typedLocale],
              url: `${site.url}/${typedLocale}`,
              telephone: site.whatsappDisplay,
              email: site.email,
              address: {
                "@type": "PostalAddress",
                addressCountry: "DO",
                addressLocality: site.address,
              },
              areaServed: "Dominican Republic",
              openingHours: "Mo-Su 06:00-22:00",
              hasMap: site.googleMapsUrl,
            }),
          }}
        />
      </body>
    </html>
  );
}
