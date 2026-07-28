import { site } from "@/config/site";
import type { Locale } from "@/i18n/config";

/**
 * Borrador de Términos y Condiciones para un servicio de transporte turístico
 * en República Dominicana.
 *
 * ⚠️ REVISIÓN LEGAL PENDIENTE: este texto es una base redactada a partir de la
 * práctica habitual del sector. Antes de publicar, el cliente debe validarlo
 * con su abogado y confirmar el RNC/RSE en src/config/site.ts.
 */

export interface TermsSection {
  heading: string;
  body: string[];
}

export const lastUpdated = "2026-07-24";

export function getTerms(locale: Locale): TermsSection[] {
  return locale === "es" ? spanish() : english();
}

function spanish(): TermsSection[] {
  return [
    {
      heading: "1. Identificación del prestador",
      body: [
        `${site.legalName}, sociedad constituida en República Dominicana, con Registro Nacional del Contribuyente (RNC) ${site.rnc} y domicilio en ${site.address}, presta servicios de transporte turístico terrestre, excursiones y alquiler de vehículos con chofer.`,
        `Canales oficiales de contacto: WhatsApp ${site.whatsappDisplay} y correo electrónico ${site.email}.`,
      ],
    },
    {
      heading: "2. Objeto y aceptación",
      body: [
        "Estas condiciones regulan el uso del sitio web y la contratación de los servicios ofrecidos. Al enviar una solicitud de reserva, el cliente declara haber leído y aceptado estos términos.",
      ],
    },
    {
      heading: "3. Reservas y confirmación",
      body: [
        "El formulario del sitio genera una SOLICITUD de reserva, no una reserva confirmada. La reserva solo queda firme cuando la empresa la confirma expresamente por WhatsApp o correo electrónico, indicando vehículo, horario y precio final.",
        "El cliente recibe un código de reserva que debe conservar para cualquier gestión posterior.",
        "La empresa puede rechazar una solicitud por falta de disponibilidad, condiciones climáticas adversas o cualquier causa que comprometa la seguridad del servicio.",
      ],
    },
    {
      heading: "4. Precios y pagos",
      body: [
        `Los precios publicados en el sitio son de referencia y están expresados en pesos dominicanos (${site.currencySymbol}). El monto definitivo se comunica al confirmar la reserva.`,
        "No se realizan cobros a través del sitio web. El pago se acuerda directamente con la empresa por los medios habilitados.",
        "Los precios incluyen combustible, chofer, peajes y seguro del vehículo, salvo indicación en contrario. No incluyen entradas, comidas ni propinas, salvo que se especifique en la descripción del servicio.",
      ],
    },
    {
      heading: "5. Cancelaciones y cambios",
      body: [
        "Las cancelaciones con más de 48 horas de antelación no generan cargo alguno.",
        "Las cancelaciones con menos de 24 horas de antelación pueden generar un cargo de hasta el 50 % del servicio, para cubrir la reserva del vehículo y del chofer.",
        "La no presentación del cliente en el punto y hora acordados (no-show) se factura como servicio prestado.",
        "Los cambios de fecha están sujetos a disponibilidad y deben solicitarse por los canales oficiales.",
      ],
    },
    {
      heading: "6. Traslados y aeropuertos",
      body: [
        "En traslados desde el aeropuerto, la empresa monitorea el número de vuelo facilitado por el cliente y ajusta la hora de recogida sin costo adicional en caso de retraso.",
        "Se incluyen 60 minutos de cortesía de espera en aeropuertos y 15 minutos en hoteles y domicilios. Transcurrido ese tiempo puede aplicarse un cargo por espera.",
        "Es responsabilidad del cliente facilitar un número de vuelo y un teléfono de contacto correctos.",
      ],
    },
    {
      heading: "7. Excursiones",
      body: [
        "Las excursiones requieren el número mínimo de pasajeros indicado en cada ficha. Si no se alcanza, la empresa puede reprogramar la salida u ofrecer el reembolso íntegro.",
        "Los itinerarios pueden modificarse por causas meteorológicas, de tráfico o de fuerza mayor, respetando siempre los puntos principales del recorrido.",
      ],
    },
    {
      heading: "8. Obligaciones del cliente",
      body: [
        "Usar el cinturón de seguridad durante todo el trayecto y seguir las instrucciones del chofer en materia de seguridad.",
        "No está permitido fumar ni consumir sustancias ilegales dentro de los vehículos.",
        "El cliente responde por los daños que él o sus acompañantes causen al vehículo por uso indebido.",
        "Los menores de edad deben viajar acompañados de un adulto responsable. El cliente debe solicitar con antelación las sillas infantiles que necesite.",
      ],
    },
    {
      heading: "9. Equipaje",
      body: [
        "La capacidad de equipaje indicada para cada vehículo es orientativa. El cliente debe informar con antelación si transporta equipaje voluminoso (tablas de surf, palos de golf, instrumentos, sillas de ruedas) para asignar un vehículo adecuado.",
        "La empresa no se responsabiliza de los objetos olvidados en el vehículo, sin perjuicio de su compromiso de custodiarlos y devolverlos cuando sea posible.",
      ],
    },
    {
      heading: "10. Responsabilidad",
      body: [
        "Todos los vehículos cuentan con la póliza de seguro obligatoria vigente conforme a la legislación dominicana.",
        "La empresa no responde por retrasos o incumplimientos derivados de caso fortuito o fuerza mayor: fenómenos meteorológicos, cierres de vías, manifestaciones, accidentes de tránsito ajenos o decisiones de autoridades.",
      ],
    },
    {
      heading: "11. Protección de datos",
      body: [
        "Los datos personales facilitados (nombre, teléfono, correo electrónico y detalles del viaje) se tratan con la única finalidad de gestionar la reserva y prestar el servicio contratado, conforme a la Ley 172-13 sobre Protección de Datos Personales.",
        "Los datos se almacenan en una base de datos con acceso restringido y no se ceden a terceros ajenos a la prestación del servicio.",
        `El cliente puede solicitar el acceso, la rectificación o la eliminación de sus datos escribiendo a ${site.email}.`,
      ],
    },
    {
      heading: "12. Reclamaciones y ley aplicable",
      body: [
        `Cualquier reclamación puede dirigirse a ${site.email} o al WhatsApp ${site.whatsappDisplay}. La empresa se compromete a responder en un plazo máximo de 72 horas.`,
        "Estas condiciones se rigen por la legislación de la República Dominicana. Para cualquier controversia, las partes se someten a los tribunales competentes del Distrito Nacional.",
      ],
    },
  ];
}

function english(): TermsSection[] {
  return [
    {
      heading: "1. Service provider",
      body: [
        `${site.legalName}, a company incorporated in the Dominican Republic, taxpayer registration number (RNC) ${site.rnc}, with address at ${site.address}, provides ground tourist transportation, excursions and chauffeured vehicle rental.`,
        `Official contact channels: WhatsApp ${site.whatsappDisplay} and email ${site.email}.`,
      ],
    },
    {
      heading: "2. Scope and acceptance",
      body: [
        "These terms govern the use of the website and the contracting of the services offered. By submitting a booking request, the customer confirms having read and accepted these terms.",
      ],
    },
    {
      heading: "3. Bookings and confirmation",
      body: [
        "The website form creates a booking REQUEST, not a confirmed booking. A booking is only firm once the company expressly confirms it by WhatsApp or email, stating vehicle, schedule and final price.",
        "The customer receives a booking code that must be kept for any later enquiry.",
        "The company may decline a request due to lack of availability, adverse weather or any circumstance that compromises the safety of the service.",
      ],
    },
    {
      heading: "4. Prices and payment",
      body: [
        `Prices are set in Dominican pesos (${site.currencySymbol}). Amounts shown in US dollars on the English site are a reference conversion at ${site.currencySymbol}${site.usdRate} = US$1 and may differ from the rate your bank applies; payment is made in pesos. All prices are indicative and the final amount is communicated when the booking is confirmed.`,
        "No charges are processed through the website. Payment is arranged directly with the company through the available methods.",
        "Prices include fuel, driver, tolls and vehicle insurance unless stated otherwise. They do not include entrance fees, meals or gratuities unless specified in the service description.",
      ],
    },
    {
      heading: "5. Cancellations and changes",
      body: [
        "Cancellations made more than 48 hours in advance are free of charge.",
        "Cancellations made less than 24 hours in advance may incur a charge of up to 50% of the service, covering the vehicle and driver reservation.",
        "Failure to appear at the agreed place and time (no-show) is billed as a service rendered.",
        "Date changes are subject to availability and must be requested through the official channels.",
      ],
    },
    {
      heading: "6. Transfers and airports",
      body: [
        "For airport transfers, the company monitors the flight number provided by the customer and adjusts the pickup time at no extra cost in the event of a delay.",
        "60 minutes of complimentary waiting time are included at airports and 15 minutes at hotels and private addresses. Beyond that, a waiting fee may apply.",
        "It is the customer's responsibility to provide a correct flight number and contact phone.",
      ],
    },
    {
      heading: "7. Excursions",
      body: [
        "Excursions require the minimum number of passengers stated on each listing. If it is not reached, the company may reschedule the departure or offer a full refund.",
        "Itineraries may change due to weather, traffic or force majeure, always respecting the main stops of the route.",
      ],
    },
    {
      heading: "8. Customer obligations",
      body: [
        "Wear a seat belt throughout the journey and follow the driver's safety instructions.",
        "Smoking and the consumption of illegal substances are not permitted inside the vehicles.",
        "The customer is liable for damage caused to the vehicle by them or their companions through improper use.",
        "Minors must travel accompanied by a responsible adult. Child seats must be requested in advance.",
      ],
    },
    {
      heading: "9. Luggage",
      body: [
        "The luggage capacity listed for each vehicle is indicative. Customers must give advance notice of oversized luggage (surfboards, golf clubs, instruments, wheelchairs) so a suitable vehicle can be assigned.",
        "The company is not liable for items left behind in the vehicle, without prejudice to its commitment to safeguard and return them whenever possible.",
      ],
    },
    {
      heading: "10. Liability",
      body: [
        "All vehicles carry the mandatory insurance policy required by Dominican law.",
        "The company is not liable for delays or non-performance caused by fortuitous events or force majeure: weather events, road closures, demonstrations, third-party traffic accidents or decisions by the authorities.",
      ],
    },
    {
      heading: "11. Data protection",
      body: [
        "Personal data provided (name, phone, email and trip details) is processed for the sole purpose of managing the booking and delivering the contracted service, in accordance with Law 172-13 on Personal Data Protection.",
        "Data is stored in a database with restricted access and is not shared with third parties unrelated to the service.",
        `Customers may request access, rectification or deletion of their data by writing to ${site.email}.`,
      ],
    },
    {
      heading: "12. Complaints and governing law",
      body: [
        `Complaints may be addressed to ${site.email} or WhatsApp ${site.whatsappDisplay}. The company undertakes to respond within a maximum of 72 hours.`,
        "These terms are governed by the laws of the Dominican Republic. Any dispute shall be submitted to the competent courts of the Distrito Nacional.",
      ],
    },
  ];
}
