import "server-only";

/**
 * Cuentas bancarias donde el negocio recibe las transferencias.
 *
 * Se leen de la variable de entorno `PAYMENT_ACCOUNTS` y NO del código: el
 * repositorio es público y un número de cuenta no tiene por qué quedar
 * indexado en GitHub —ni en el historial de git, que no se puede borrar—.
 * Cambiarlas es editar la variable en Vercel y redesplegar, sin tocar código.
 *
 * El módulo es `server-only`: aunque alguien lo importara desde un componente
 * de cliente por error, el build fallaría en vez de filtrar los datos al
 * navegador. La página de la reserva es un componente de servidor y los pinta
 * en el HTML, que es justo lo que tiene que ver el cliente que va a pagar.
 *
 * Formato (JSON en una sola línea):
 *
 *   PAYMENT_ACCOUNTS=[{"bank":"Banco Popular Dominicano","accountType":"Corriente","accountNumber":"1234567890","holder":"Nombre Apellido","document":"001-0000000-0"}]
 */

export interface PaymentAccount {
  bank: string;
  /** "Ahorros", "Corriente"… */
  accountType: string;
  accountNumber: string;
  /** Titular tal como aparece en el banco: el cliente lo compara al transferir. */
  holder: string;
  /** Cédula o RNC. Muchos bancos lo piden en transferencias interbancarias. */
  document?: string;
  currency?: string;
}

function isAccount(value: unknown): value is PaymentAccount {
  if (typeof value !== "object" || value === null) return false;
  const account = value as Record<string, unknown>;
  return (
    typeof account.bank === "string" &&
    typeof account.accountType === "string" &&
    typeof account.accountNumber === "string" &&
    typeof account.holder === "string"
  );
}

export function getPaymentAccounts(): PaymentAccount[] {
  const raw = process.env.PAYMENT_ACCOUNTS?.trim();
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("PAYMENT_ACCOUNTS no es un array");

    // Se descarta cualquier entrada incompleta en lugar de pintar una cuenta a
    // medias: enseñar un número sin titular invita a que alguien transfiera
    // sin poder comprobar a quién.
    const accounts = parsed.filter(isAccount);
    if (accounts.length !== parsed.length) {
      console.error("[payment] hay cuentas en PAYMENT_ACCOUNTS con campos incompletos");
    }
    return accounts;
  } catch (error) {
    // Sin cuentas válidas, la página manda al cliente a WhatsApp a pedir los
    // datos. Es preferible a caerse o a mostrar algo a medio formar.
    console.error("[payment] PAYMENT_ACCOUNTS mal formada", error);
    return [];
  }
}
