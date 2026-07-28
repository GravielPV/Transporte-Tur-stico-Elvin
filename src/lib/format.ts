import { site } from "@/config/site";

/**
 * Convierte un precio en pesos a dólares con la tasa de referencia de
 * `site.usdRate`. Los precios se guardan SIEMPRE en pesos en la base de datos:
 * el dólar es solo una conversión de cara al visitante.
 */
export function toUsd(amountDop: number): number {
  return amountDop / site.usdRate;
}

/**
 * Precios de catálogo (tarifas, excursiones, flota, cotizador).
 *
 * En español se muestran en pesos; en inglés, convertidos a dólares con la
 * tasa de referencia. Para importes que el cliente transfiere de verdad al
 * banco usar `formatDop`: esos se pagan en pesos pase lo que pase.
 */
export function formatMoney(amount: number | null | undefined, locale = "es"): string {
  if (amount === null || amount === undefined) return "—";
  const inUsd = locale === "en";
  return new Intl.NumberFormat(inUsd ? "en-US" : "es-DO", {
    style: "currency",
    currency: inUsd ? "USD" : site.currency,
    maximumFractionDigits: 0,
  }).format(inUsd ? toUsd(amount) : amount);
}

/** Importe en pesos, sin convertir, en cualquier idioma. */
export function formatDop(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return "—";
  return new Intl.NumberFormat("es-DO", {
    style: "currency",
    currency: site.currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Equivalente aproximado en dólares, para acompañar a un importe en pesos. */
export function formatUsdApprox(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(toUsd(amount));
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
