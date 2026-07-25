import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLocale, path, type Locale } from "@/i18n/config";
import { whatsappLink } from "@/config/site";
import { CheckIcon, WhatsAppIcon } from "@/components/icons";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function BookingSuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ code?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const typedLocale = locale as Locale;
  const dict = getDictionary(typedLocale);
  const { code } = await searchParams;

  const message =
    typedLocale === "es"
      ? `Hola, acabo de enviar la reserva ${code ?? ""}. Quisiera confirmar los detalles.`
      : `Hi, I just submitted booking ${code ?? ""}. I'd like to confirm the details.`;

  return (
    <div className="container-page flex min-h-[60vh] max-w-xl flex-col items-center justify-center py-20 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-sea-100 text-sea-700">
        <CheckIcon className="h-8 w-8" />
      </span>

      <h1 className="mt-6 text-3xl font-bold tracking-tight text-sea-950">
        {dict.booking.success.title}
      </h1>
      <p className="mt-3 text-slate-600">{dict.booking.success.body}</p>

      {code && (
        <div className="mt-8 w-full rounded-card border border-dashed border-sea-300 bg-sea-50 px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-sea-700">
            {dict.booking.success.code}
          </p>
          <p className="mt-1 text-3xl font-bold tracking-widest text-sea-900">{code}</p>
        </div>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a
          href={whatsappLink(message)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1fb757]"
        >
          <WhatsAppIcon className="h-4 w-4" />
          {dict.booking.success.whatsapp}
        </a>
        <Link href={path("home", typedLocale)} className="btn-secondary">
          {dict.booking.success.home}
        </Link>
      </div>
    </div>
  );
}
