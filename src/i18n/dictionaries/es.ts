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
    rates: "Tarifas",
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
  rates: {
    title: "Tarifas",
    subtitle:
      "Precios cerrados, por vehículo y no por persona. Sin cargos ocultos ni sorpresas al llegar.",
    eyebrow: "Precios claros",
    transfersTitle: "Traslados punto a punto",
    transfersSubtitle:
      "El precio es por vehículo: viajen dos personas o seis, la tarifa es la misma.",
    route: "Ruta",
    searchLabel: "Buscar por destino",
    searchPlaceholder: "Punta Cana, Samaná, aeropuerto…",
    noResults: "No encontramos esa ruta. Escríbenos y te la cotizamos al momento.",
    duration: "Tiempo aprox.",
    minutes: "min",
    km: "km",
    perVehicle: "por vehículo",
    consult: "Consultar",
    empty:
      "Estamos actualizando las tarifas. Escríbenos por WhatsApp y te damos el precio al momento.",
    toursTitle: "Excursiones",
    toursSubtitle: "Precio por persona, con transporte, guía y entradas incluidas.",
    rentalTitle: "Renta por día con chofer",
    rentalSubtitle: "El vehículo y el chofer a tu disposición durante toda la jornada.",
    quote: {
      title: "Calcula tu traslado",
      subtitle: "Elige la ruta y el vehículo: el precio sale al instante.",
      route: "¿A dónde vas?",
      vehicle: "Tipo de vehículo",
      pickRoute: "Elige una ruta",
      total: "Precio del traslado",
      unavailable: "Ese vehículo no cubre esta ruta. Prueba con otro o escríbenos.",
      /** Cuando la ruta existe pero todavía no tiene ningún precio publicado. */
      noPrice: "Todavía no hemos publicado el precio de esta ruta. Escríbenos y te lo damos al momento.",
      cta: "Reservar este traslado",
      whatsapp: "Cotizar por WhatsApp",
      upTo: "hasta",
    },
    includedTitle: "Todas las tarifas incluyen",
    included: [
      "Chofer profesional y combustible",
      "Peajes y seguro del vehículo",
      "Aire acondicionado y agua de cortesía",
      "Seguimiento del vuelo en traslados de aeropuerto",
    ],
    notIncludedTitle: "No incluyen",
    notIncluded: ["Entradas y comidas, salvo que se indique", "Propinas al chofer o al guía"],
    notesTitle: "Antes de reservar",
    notes: [
      "El precio final se confirma por WhatsApp antes de cualquier pago. No se cobra nada en línea.",
      "Cancelar con más de 48 horas de antelación no tiene ningún cargo.",
      "En el aeropuerto esperamos 60 minutos sin costo; en hoteles y domicilios, 15 minutos.",
      "¿Necesitas silla para niños o llevas equipaje voluminoso? Avísanos al reservar y lo preparamos.",
    ],
  },
  reservation: {
    title: "Tu reserva",
    notFound: {
      title: "No encontramos esa reserva",
      body: "Comprueba que el enlace esté completo. Si lo perdiste, escríbenos por WhatsApp con tu código de reserva y te lo enviamos de nuevo.",
    },
    code: "Código de reserva",
    saveLink: "Guarda este enlace: desde aquí puedes subir tu comprobante y ver el estado de tu reserva.",
    copyLink: "Copiar enlace",
    copied: "Enlace copiado",
    details: "Detalles del servicio",
    status: {
      label: "Estado",
      pending: "Pendiente de pago",
      reviewing: "Comprobante en revisión",
      confirmed: "Reserva confirmada",
      rejected: "Comprobante rechazado",
      cancelled: "Reserva cancelada",
      completed: "Servicio completado",
    },
    statusHelp: {
      pending: "Transfiere el monto y sube el comprobante para confirmar tu reserva.",
      reviewing: "Recibimos tu comprobante. Lo revisamos y te confirmamos por WhatsApp, normalmente en menos de un día.",
      confirmed: "¡Todo listo! Te esperamos el día del servicio. Cualquier cambio, escríbenos por WhatsApp.",
      rejected: "Hubo un problema con el comprobante. Revisa el motivo y vuelve a subirlo.",
      cancelled: "Esta reserva está cancelada. Si crees que es un error, escríbenos.",
      completed: "Gracias por viajar con nosotros. ¡Esperamos verte pronto!",
    },
    hold: {
      label: "Fecha apartada hasta",
      warning: "Si no recibimos el comprobante antes de esa hora, la fecha vuelve a quedar libre.",
      expired: "El plazo para apartar esta fecha venció y ya no está reservada. Escríbenos por WhatsApp para comprobar si sigue disponible.",
    },
    payment: {
      title: "Cómo pagar",
      amount: "Monto a transferir",
      amountPending: "Te confirmamos el monto por WhatsApp",
      amountPendingHelp: "Este servicio se cotiza a medida. Escríbenos y te pasamos el monto exacto antes de que transfieras.",
      fullPayment: "Pago completo por adelantado",
      noAccounts: "Escríbenos por WhatsApp y te enviamos los datos para la transferencia.",
      bank: "Banco",
      accountType: "Tipo de cuenta",
      accountNumber: "Número de cuenta",
      holder: "Titular",
      document: "Cédula / RNC",
      copy: "Copiar",
      reference: "Pon tu código de reserva como concepto de la transferencia.",
      /** Solo se enseña en inglés: el importe se transfiere en pesos. */
      approxUsd: "aproximadamente",
    },
    upload: {
      title: "Subir comprobante",
      subtitle: "Una foto o captura de la transferencia. Formatos: JPG, PNG, WebP o PDF, hasta 6 MB.",
      file: "Comprobante",
      choose: "Elegir archivo",
      amount: "Monto transferido",
      amountHint: "Opcional, nos ayuda a cuadrarlo más rápido",
      reference: "Número de referencia",
      referenceHint: "Opcional, el que da el banco",
      submit: "Enviar comprobante",
      submitting: "Enviando…",
      replace: "Subir otro comprobante",
      sent: "Comprobante enviado",
      sentAt: "Enviado el",
      errors: {
        no_file: "Elige el archivo del comprobante.",
        too_large: "El archivo pesa más de 6 MB. Prueba con una captura en vez de la foto original.",
        bad_type: "Formato no admitido. Usa JPG, PNG, WebP o PDF.",
        not_found: "No encontramos esta reserva. Revisa el enlace.",
        closed: "Esta reserva ya no admite comprobantes. Escríbenos por WhatsApp.",
        server: "No pudimos enviar el comprobante. Inténtalo otra vez o mándanoslo por WhatsApp.",
      },
    },
    whatsapp: "Escribir por WhatsApp",
  },
  howItWorks: {
    title: "Reservar es así de simple",
    subtitle: "Tres pasos y sin pagar nada por adelantado.",
    steps: [
      {
        title: "Elige y envía",
        description:
          "Escoge el servicio, la fecha y el vehículo. El calendario solo muestra los días que tenemos libres.",
      },
      {
        title: "Te confirmamos",
        description:
          "Recibes tu código de reserva y te escribimos por WhatsApp con el vehículo, la hora y el precio final.",
      },
      {
        title: "Te recogemos",
        description:
          "El chofer llega al punto acordado. Si tu vuelo se retrasa, ajustamos la hora sin costo.",
      },
    ],
  },
  faq: {
    title: "Preguntas frecuentes",
    subtitle: "Lo que más nos preguntan antes de reservar.",
    items: [
      {
        question: "¿Tengo que pagar algo por internet?",
        answer:
          "No. El sitio no cobra nada: el formulario envía una solicitud y el pago se acuerda directamente con nosotros al confirmar la reserva.",
      },
      {
        question: "¿El precio es por persona o por vehículo?",
        answer:
          "Los traslados y la renta por día se cobran por vehículo, viajen dos personas o seis. Las excursiones sí se cobran por persona.",
      },
      {
        question: "¿Qué pasa si mi vuelo se retrasa?",
        answer:
          "Si nos das el número de vuelo, lo monitoreamos y ajustamos la hora de recogida sin costo adicional. Además incluimos 60 minutos de espera de cortesía en el aeropuerto.",
      },
      {
        question: "¿Puedo cancelar o cambiar la fecha?",
        answer:
          "Cancelar con más de 48 horas de antelación no tiene ningún cargo. Con menos de 24 horas puede aplicarse un cargo de hasta el 50 %. Los cambios de fecha dependen de la disponibilidad.",
      },
      {
        question: "¿Qué incluye el precio?",
        answer:
          "Chofer, combustible, peajes y seguro del vehículo. No incluye entradas, comidas ni propinas, salvo que se indique en la descripción del servicio.",
      },
      {
        question: "¿Llevan sillas para niños?",
        answer:
          "Sí, pero hay que pedirlas al reservar para tenerlas listas. Los menores deben viajar acompañados de un adulto responsable.",
      },
      {
        question: "¿Y si somos un grupo grande?",
        answer:
          "Tenemos minivans y autobús. Si el grupo no cabe en un solo vehículo, organizamos el viaje con varios. Escríbenos por WhatsApp con el número de pasajeros.",
      },
      {
        question: "¿Con cuánta antelación debo reservar?",
        answer:
          "Cuanto antes, mejor, sobre todo en temporada alta. Aun así aceptamos solicitudes con un día de antelación y, si hay disponibilidad, resolvemos el mismo día por WhatsApp.",
      },
    ],
  },
  coverage: {
    title: "Dónde te llevamos",
    subtitle: "Cubrimos los principales destinos turísticos del país.",
    note: "¿Tu destino no está en la lista? Escríbenos: llegamos a todo el país.",
  },
  testimonials: {
    title: "Lo que dicen nuestros clientes",
    subtitle: "Reseñas verificadas en Google.",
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
    /** Aclara en qué moneda están los precios que se acaban de mostrar. */
    currencyNote: "RD$ = pesos dominicanos.",
    language: "English",
  },
};

export type Dictionary = typeof es;
