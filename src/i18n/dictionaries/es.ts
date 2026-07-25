/**
 * Diccionario base (español). La forma de este objeto define el tipo
 * `Dictionary`, así que cualquier clave que falte en `en.ts` da error de
 * compilación — es imposible que un idioma se quede sin traducir.
 */
export const es = {
  nav: {
    home: "Inicio",
    tours: "Excursiones",
    fleet: "Flota",
    booking: "Reservar",
    contact: "Contacto",
    terms: "Términos",
    bookNow: "Reservar ahora",
  },
  hero: {
    eyebrow: "Transporte turístico en República Dominicana",
    title: "Viaja cómodo, llega a tiempo",
    subtitle:
      "Traslados al aeropuerto, excursiones y renta de vehículos con chofer. Reserva en línea en menos de dos minutos y recibe confirmación por WhatsApp.",
    ctaPrimary: "Reservar ahora",
    ctaSecondary: "Ver excursiones",
    stats: {
      years: "años de experiencia",
      trips: "viajes completados",
      rating: "calificación de clientes",
    },
  },
  services: {
    title: "Nuestros servicios",
    subtitle: "Tres formas de moverte con nosotros",
    transfer: {
      title: "Traslados",
      description:
        "Aeropuerto, hotel o cualquier punto del país. Te esperamos con el vuelo monitoreado y precio cerrado, sin sorpresas.",
      cta: "Reservar traslado",
    },
    tour: {
      title: "Excursiones",
      description:
        "Saona, Los Haitises, Ciudad Colonial y más. Guía bilingüe, transporte con aire acondicionado y todo incluido.",
      cta: "Ver excursiones",
    },
    daily_rental: {
      title: "Renta por día",
      description:
        "Un vehículo con chofer a tu disposición durante todo el día. Ideal para negocios, bodas y grupos.",
      cta: "Reservar por día",
    },
  },
  tours: {
    title: "Excursiones",
    subtitle: "Los destinos más pedidos por nuestros clientes",
    perPerson: "por persona",
    duration: "Duración",
    hours: "horas",
    minPeople: "Mínimo",
    people: "personas",
    includes: "Incluye",
    book: "Reservar esta excursión",
    empty: "Pronto publicaremos nuestras excursiones. Escríbenos por WhatsApp mientras tanto.",
    backToTours: "Volver a excursiones",
  },
  fleet: {
    title: "Nuestra flota",
    subtitle: "Vehículos con mantenimiento al día y aire acondicionado",
    passengers: "pasajeros",
    luggage: "maletas",
    from: "Desde",
    perDay: "por día",
    book: "Reservar este vehículo",
    empty: "Estamos actualizando la flota. Escríbenos por WhatsApp para consultar disponibilidad.",
    categories: {
      sedan: "Sedán",
      suv: "SUV",
      minivan: "Minivan",
      bus: "Autobús",
    },
  },
  booking: {
    title: "Reserva tu viaje",
    subtitle:
      "Completa el formulario y te confirmamos por WhatsApp. No se cobra nada en línea.",
    steps: { service: "Servicio", details: "Detalles", contact: "Contacto" },
    step: "Paso",
    of: "de",
    serviceQuestion: "¿Qué necesitas?",
    fields: {
      vehicle: "Vehículo",
      vehicleAny: "El que recomienden",
      tour: "Excursión",
      date: "Fecha",
      startDate: "Fecha de inicio",
      endDate: "Fecha de fin",
      time: "Hora de recogida",
      passengers: "Pasajeros",
      pickup: "Lugar de recogida",
      pickupPlaceholder: "Hotel, aeropuerto o dirección",
      dropoff: "Destino",
      dropoffPlaceholder: "¿A dónde vas?",
      flight: "Número de vuelo",
      flightHint: "Opcional — monitoreamos tu vuelo por retrasos",
      name: "Nombre completo",
      email: "Correo electrónico",
      phone: "Teléfono / WhatsApp",
      notes: "Comentarios",
      notesPlaceholder: "Sillas para niños, paradas adicionales, equipaje especial…",
    },
    summary: "Resumen",
    estimate: "Estimado",
    estimateNote:
      "Precio de referencia. Confirmamos el monto final por WhatsApp antes de cualquier pago.",
    /** Se muestra cuando ningún vehículo de la flota da esa capacidad. */
    capacityWarning:
      "Ningún vehículo de la flota llega a esa cantidad de pasajeros. Escríbenos por WhatsApp y organizamos el viaje con varios vehículos.",
    unavailable: "No disponible en esa fecha",
    unavailableHelp:
      "Ese día no tenemos disponibilidad. Prueba con otra fecha o escríbenos por WhatsApp.",
    checking: "Verificando disponibilidad…",
    available: "Disponible",
    next: "Continuar",
    back: "Atrás",
    submit: "Enviar solicitud",
    submitting: "Enviando…",
    required: "Campo obligatorio",
    success: {
      title: "¡Solicitud recibida!",
      body: "Guarda tu código de reserva. Te escribimos por WhatsApp para confirmar los detalles.",
      code: "Código de reserva",
      whatsapp: "Escribir por WhatsApp",
      home: "Volver al inicio",
    },
    errors: {
      generic: "No pudimos guardar tu reserva. Intenta de nuevo o escríbenos por WhatsApp.",
      date: "Selecciona una fecha válida.",
      dateTooSoon: "Necesitamos al menos un día de antelación para esa reserva.",
      endBeforeStart: "La fecha de fin debe ser posterior a la de inicio.",
      capacity: "Ese vehículo no tiene capacidad para esa cantidad de pasajeros.",
    },
  },
  why: {
    title: "¿Por qué viajar con nosotros?",
    items: [
      {
        title: "Choferes locales",
        description: "Conocen las rutas, los tiempos y los mejores lugares para parar.",
      },
      {
        title: "Precio cerrado",
        description: "Te decimos el monto antes de salir. Sin cargos ocultos ni sorpresas.",
      },
      {
        title: "Vuelos monitoreados",
        description: "Si tu vuelo se retrasa, ajustamos la recogida sin costo adicional.",
      },
      {
        title: "Atención por WhatsApp",
        description: "Un solo número para reservar, cambiar o preguntar cualquier cosa.",
      },
    ],
  },
  reviews: {
    title: "Lo que dicen nuestros clientes",
    subtitle: "Reseñas verificadas en Google",
    cta: "Ver en Google Maps",
    leaveReview: "Dejar una reseña",
  },
  contact: {
    title: "Contacto",
    subtitle: "Estamos disponibles todos los días",
    whatsapp: "WhatsApp",
    email: "Correo",
    phone: "Teléfono",
    address: "Ubicación",
    hours: "Horario",
    writeUs: "Escríbenos por WhatsApp",
    defaultMessage: "Hola, quisiera información sobre sus servicios de transporte.",
  },
  terms: {
    title: "Términos y Condiciones",
    updated: "Última actualización",
  },
  footer: {
    services: "Servicios",
    company: "Empresa",
    legal: "Legal",
    rights: "Todos los derechos reservados.",
    rnc: "RNC",
    builtWith: "Reservas gestionadas en línea",
    /** Acceso discreto al panel; solo lo usa el dueño del negocio. */
    adminPanel: "Panel de administración",
  },
  common: {
    loading: "Cargando…",
    currency: "RD$",
    language: "English",
  },
};

export type Dictionary = typeof es;
