import { site } from "@/config/site";

export function formatMoney(amount: number | null | undefined, locale = "es"): string {
  if (amount === null || amount === undefined) return "—";
  return new Intl.NumberFormat(locale === "es" ? "es-DO" : "en-US", {
    style: "currency",
    currency: site.currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Código de reserva legible por teléfono: TE-8F3K2Q.
 * El alfabeto excluye O/0, I/1 y similares para que nadie los confunda al
 * dictarlos por WhatsApp o por teléfono.
 */
export function generateBookingCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `TE-${code}`;
}
