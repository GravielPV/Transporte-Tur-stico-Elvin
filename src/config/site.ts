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
} as const;

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}
