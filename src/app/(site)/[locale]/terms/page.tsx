import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { alternatesFor, isLocale, type Locale } from "@/i18n/config";
import { getTerms, lastUpdated } from "@/content/terms";
import { formatDateShort } from "@/lib/dates";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale as Locale);
  return {
    title: dict.terms.title,
    alternates: alternatesFor("terms", locale as Locale),
    robots: { index: true, follow: false },
  };
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const typedLocale = locale as Locale;
  const dict = getDictionary(typedLocale);
  const sections = getTerms(typedLocale);

  return (
    <div className="container-page max-w-3xl py-16">
      <h1 className="section-title">{dict.terms.title}</h1>
      <p className="mt-3 text-sm text-slate-500">
        {dict.terms.updated}: {formatDateShort(lastUpdated, typedLocale)}
      </p>

      <div className="mt-10 space-y-10">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-xl font-semibold text-sea-950">{section.heading}</h2>
            <div className="mt-3 space-y-3">
              {section.body.map((paragraph, index) => (
                <p key={index} className="leading-relaxed text-slate-700">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
