import { site, whatsappLink } from "@/config/site";
import { WhatsAppIcon } from "@/components/icons";

/** Estado vacío: la base de datos aún no tiene registros publicados. */
export function EmptyState({ message, cta }: { message: string; cta: string }) {
  return (
    <div className="mt-10 rounded-card border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
      <p className="mx-auto max-w-md text-slate-600">{message}</p>
      <a
        href={whatsappLink(message)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1fb757]"
      >
        <WhatsAppIcon className="h-4 w-4" />
        {cta} · {site.whatsappDisplay}
      </a>
    </div>
  );
}
