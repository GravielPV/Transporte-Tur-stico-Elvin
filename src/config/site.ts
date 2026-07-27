/**
 * Datos del negocio.
 * >>> ESTE ES EL ÚNICO ARCHIVO QUE HAY QUE EDITAR PARA PERSONALIZAR LA MARCA <<<
 */
export const site = {
  name: "Transporte Turístico Elvin",
  legalName: "Transporte Turístico Elvin SRL", // aparece en Términos y Condiciones
  /** Marca en dos líneas, igual que en el logo. Se usa en el encabezado. */
  brandTop: "Transporte Turístico",
  brandBottom: "Elvin",
  tagline: {
    es: "Transporte turístico y excursiones en República Dominicana",
    en: "Tourist transportation and excursions in the Dominican Republic",
  },
  // Número de WhatsApp Business en formato internacional, solo dígitos.
  whatsapp: "18297877417",
  whatsappDisplay: "+1 (829) 787-7417",
  /**
   * Correo de reservas. Vacío = el sitio oculta el correo en el pie y en la
   * página de contacto, en lugar de publicar una dirección inventada.
   */
  email: "",
  // TODO confirmar con el cliente la ciudad/dirección exacta: aparece en el pie
  // y en los datos estructurados que lee Google.
  address: "República Dominicana",
  // RNC / RSE del cliente — se usa en la página de Términos y Condiciones.
  rnc: "131-35885-3",
  // URL pública del sitio (Vercel la inyecta en producción).
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  // Ficha de Google Maps (Google Business Profile). Pegar el enlace corto y el embed.
  googleMapsUrl: "https://www.google.com/maps/search/Transporte+Tur%C3%ADstico+Elvin",
  googleMapsEmbed: "", // src del iframe de Google Maps; vacío = se oculta el mapa
  currency: "DOP",
  currencySymbol: "RD$",
  social: {
    instagram: "",
    facebook: "",
  },
  hours: {
    es: "Lunes a domingo, 6:00 a.m. – 10:00 p.m.",
    en: "Monday to Sunday, 6:00 a.m. – 10:00 p.m.",
  },
  /** Antelación mínima para reservar, en días. 0 = se puede reservar hoy mismo. */
  minLeadDays: 1,
  /** Ventana máxima de reserva hacia el futuro, en días. */
  maxAdvanceDays: 365,

  /**
   * Cobro por transferencia bancaria.
   *
   * El flujo es: el cliente reserva → ve estos datos y transfiere → sube el
   * screenshot → el administrador lo verifica desde el panel y la reserva
   * queda confirmada.
   */
  payment: {
    /** Porcentaje del precio que hay que transferir para apartar. 100 = todo. */
    percentDue: 100,
    /** Horas que se guarda la fecha sin comprobante. Al vencer, se libera. */
    holdHours: 24,
    /*
     * Las cuentas bancarias NO viven aquí: este repositorio es público y un
     * número de cuenta quedaría indexado y en el historial de git para
     * siempre. Se leen de la variable de entorno `PAYMENT_ACCOUNTS`, en
     * src/lib/payment-accounts.ts.
     */
  },

  /**
   * Cifras de confianza de la portada.
   *
   * ⚠️ TODO CONFIRMAR CON EL CLIENTE. Son afirmaciones públicas sobre el
   * negocio: si no son ciertas, engañan al visitante. Cualquiera que se deje
   * vacía ("") desaparece de la portada en lugar de mostrar un número
   * inventado.
   */
  trust: {
    years: "10+", // años de experiencia
    trips: "5,000+", // viajes completados
    rating: "4.9", // media de Google; "" = se oculta el bloque de estrellas
    reviewCount: "", // nº de reseñas de Google, ej. "127"
  },

  /**
   * Reseñas de clientes para la portada.
   *
   * Se deja VACÍO a propósito: publicar testimonios inventados es engañoso y
   * además Google penaliza las reseñas falsas. Rellenar solo con reseñas
   * reales —copiadas de la ficha de Google Business o autorizadas por el
   * cliente—. Mientras esté vacío, la sección no se muestra.
   */
  testimonials: [] as {
    name: string;
    origin: string;
    rating: number;
    text: { es: string; en: string };
  }[],

  /**
   * Zonas donde se presta servicio. Aparecen en la portada y ayudan al SEO
   * local ("transporte turístico Bávaro", "traslado aeropuerto Punta Cana").
   */
  serviceAreas: [
    "Punta Cana",
    "Bávaro",
    "Uvero Alto",
    "La Romana",
    "Bayahíbe",
    "Santo Domingo",
    "Boca Chica",
    "Juan Dolio",
    "Samaná",
    "Las Terrenas",
    "Puerto Plata",
    "Miches",
  ],
} as const;

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}
