import type { Dictionary } from "./es";

export const en: Dictionary = {
  nav: {
    home: "Home",
    tours: "Tours",
    fleet: "Fleet",
    rates: "Rates",
    booking: "Book",
    contact: "Contact",
    terms: "Terms",
    bookNow: "Book now",
  },
  hero: {
    eyebrow: "Tourist transportation in the Dominican Republic",
    title: "Travel comfortably, arrive on time",
    subtitle:
      "Airport transfers, excursions and chauffeured vehicle rentals. Book online in under two minutes and get confirmation on WhatsApp.",
    ctaPrimary: "Book now",
    ctaSecondary: "See tours",
  },
  services: {
    title: "Our services",
    subtitle: "Three ways to travel with us",
    transfer: {
      title: "Transfers",
      description:
        "Airport, hotel or anywhere in the country. We track your flight and quote a fixed price — no surprises.",
      cta: "Book a transfer",
    },
    tour: {
      title: "Tours",
      description:
        "Saona, Los Haitises, the Colonial City and more. Bilingual guide, air-conditioned transport, all included.",
      cta: "See tours",
    },
    daily_rental: {
      title: "Daily rental",
      description:
        "A vehicle with driver at your disposal all day. Perfect for business, weddings and groups.",
      cta: "Book by the day",
    },
  },
  tours: {
    title: "Tours",
    subtitle: "The destinations our customers ask for most",
    perPerson: "per person",
    duration: "Duration",
    hours: "hours",
    minPeople: "Minimum",
    people: "people",
    includes: "Includes",
    book: "Book this tour",
    empty: "Our tours will be published shortly. Message us on WhatsApp in the meantime.",
    backToTours: "Back to tours",
  },
  fleet: {
    title: "Our fleet",
    subtitle: "Well-maintained, air-conditioned vehicles",
    passengers: "passengers",
    luggage: "bags",
    from: "From",
    perDay: "per day",
    book: "Book this vehicle",
    empty: "We are updating the fleet. Message us on WhatsApp to check availability.",
    categories: {
      sedan: "Sedan",
      suv: "SUV",
      minivan: "Minivan",
      bus: "Coach",
    },
  },
  booking: {
    title: "Book your trip",
    subtitle: "Fill in the form and we'll confirm on WhatsApp. Nothing is charged online.",
    steps: { service: "Service", details: "Details", contact: "Contact" },
    step: "Step",
    of: "of",
    serviceQuestion: "What do you need?",
    fields: {
      vehicle: "Vehicle",
      vehicleAny: "Whatever you recommend",
      tour: "Tour",
      date: "Date",
      startDate: "Start date",
      endDate: "End date",
      time: "Pickup time",
      passengers: "Passengers",
      pickup: "Pickup location",
      pickupPlaceholder: "Hotel, airport or address",
      dropoff: "Destination",
      dropoffPlaceholder: "Where are you going?",
      flight: "Flight number",
      flightHint: "Optional — we track your flight for delays",
      name: "Full name",
      email: "Email",
      phone: "Phone / WhatsApp",
      notes: "Comments",
      notesPlaceholder: "Child seats, extra stops, oversized luggage…",
    },
    summary: "Summary",
    estimate: "Estimate",
    estimateNote:
      "Reference price. We confirm the final amount on WhatsApp before any payment.",
    capacityWarning:
      "No single vehicle in our fleet seats that many passengers. Message us on WhatsApp and we'll arrange the trip with several vehicles.",
    unavailable: "Not available on that date",
    unavailableHelp:
      "We have no availability that day. Try another date or message us on WhatsApp.",
    checking: "Checking availability…",
    available: "Available",
    next: "Continue",
    back: "Back",
    submit: "Send request",
    submitting: "Sending…",
    required: "Required field",
    success: {
      title: "Request received!",
      body: "Save your booking code. We'll message you on WhatsApp to confirm the details.",
      code: "Booking code",
      whatsapp: "Message on WhatsApp",
      home: "Back to home",
    },
    errors: {
      generic: "We couldn't save your booking. Try again or message us on WhatsApp.",
      date: "Please pick a valid date.",
      dateTooSoon: "We need at least one day's notice for that booking.",
      endBeforeStart: "The end date must come after the start date.",
      capacity: "That vehicle can't carry that many passengers.",
    },
  },
  rates: {
    title: "Rates",
    subtitle:
      "Fixed prices, per vehicle and not per person. No hidden fees, no surprises on arrival.",
    eyebrow: "Clear pricing",
    transfersTitle: "Point-to-point transfers",
    transfersSubtitle:
      "The price is per vehicle: whether two of you travel or six, the fare is the same.",
    route: "Route",
    searchLabel: "Search by destination",
    searchPlaceholder: "Punta Cana, Samaná, airport…",
    noResults: "We couldn't find that route. Message us and we'll quote it right away.",
    duration: "Approx. time",
    minutes: "min",
    km: "km",
    perVehicle: "per vehicle",
    consult: "Ask us",
    empty:
      "We are updating our rates. Message us on WhatsApp and we'll quote your trip right away.",
    toursTitle: "Tours",
    toursSubtitle: "Price per person, including transport, guide and entrance fees.",
    rentalTitle: "Daily rental with driver",
    rentalSubtitle: "The vehicle and driver at your disposal for the whole day.",
    quote: {
      title: "Work out your transfer",
      subtitle: "Pick the route and the vehicle — the price appears instantly.",
      route: "Where are you going?",
      vehicle: "Vehicle type",
      pickRoute: "Choose a route",
      total: "Transfer price",
      unavailable: "That vehicle doesn't cover this route. Try another one or message us.",
      noPrice: "We haven't published the price for this route yet. Message us and we'll quote it right away.",
      cta: "Book this transfer",
      whatsapp: "Quote on WhatsApp",
      upTo: "up to",
    },
    includedTitle: "Every rate includes",
    included: [
      "Professional driver and fuel",
      "Tolls and vehicle insurance",
      "Air conditioning and complimentary water",
      "Flight tracking on airport transfers",
    ],
    notIncludedTitle: "Not included",
    notIncluded: ["Entrance fees and meals, unless stated", "Gratuities for the driver or guide"],
    notesTitle: "Before you book",
    notes: [
      "The final price is confirmed on WhatsApp before any payment. Nothing is charged online.",
      "Cancelling more than 48 hours in advance is free of charge.",
      "We wait 60 minutes free of charge at the airport, and 15 minutes at hotels and addresses.",
      "Need a child seat or travelling with oversized luggage? Tell us when booking and we'll have it ready.",
    ],
  },
  reservation: {
    title: "Your booking",
    notFound: {
      title: "We couldn't find that booking",
      body: "Check that the link is complete. If you lost it, message us on WhatsApp with your booking code and we'll send it again.",
    },
    code: "Booking code",
    saveLink: "Save this link: from here you can upload your payment proof and check your booking status.",
    copyLink: "Copy link",
    copied: "Link copied",
    details: "Service details",
    status: {
      label: "Status",
      pending: "Awaiting payment",
      reviewing: "Payment proof under review",
      confirmed: "Booking confirmed",
      rejected: "Payment proof rejected",
      cancelled: "Booking cancelled",
      completed: "Service completed",
    },
    statusHelp: {
      pending: "Transfer the amount and upload your proof of payment to confirm your booking.",
      reviewing: "We got your proof of payment. We'll review it and confirm on WhatsApp, usually within a day.",
      confirmed: "All set! We'll see you on the day. For any changes, message us on WhatsApp.",
      rejected: "There was a problem with the proof of payment. Check the reason and upload it again.",
      cancelled: "This booking is cancelled. If you think that's a mistake, message us.",
      completed: "Thanks for travelling with us. We hope to see you again!",
    },
    hold: {
      label: "Date held until",
      warning: "If we don't receive your proof of payment by then, the date is released.",
      expired: "The hold on this date has expired and it is no longer reserved. Message us on WhatsApp to check whether it's still available.",
    },
    payment: {
      title: "How to pay",
      amount: "Amount to transfer",
      amountPending: "We'll confirm the amount on WhatsApp",
      amountPendingHelp: "This service is quoted individually. Message us and we'll give you the exact amount before you transfer.",
      fullPayment: "Full payment in advance",
      noAccounts: "Message us on WhatsApp and we'll send you the bank details for the transfer.",
      bank: "Bank",
      accountType: "Account type",
      accountNumber: "Account number",
      holder: "Account holder",
      document: "ID / Tax number",
      copy: "Copy",
      reference: "Use your booking code as the transfer reference.",
      approxUsd: "approximately",
    },
    upload: {
      title: "Upload proof of payment",
      subtitle: "A photo or screenshot of the transfer. Formats: JPG, PNG, WebP or PDF, up to 6 MB.",
      file: "Proof of payment",
      choose: "Choose file",
      amount: "Amount transferred",
      amountHint: "Optional, helps us match it faster",
      reference: "Reference number",
      referenceHint: "Optional, the one your bank gives you",
      submit: "Send proof of payment",
      submitting: "Sending…",
      replace: "Upload another proof",
      sent: "Proof of payment sent",
      sentAt: "Sent on",
      errors: {
        no_file: "Please choose the proof of payment file.",
        too_large: "The file is over 6 MB. Try a screenshot instead of the original photo.",
        bad_type: "Format not supported. Use JPG, PNG, WebP or PDF.",
        not_found: "We couldn't find this booking. Please check the link.",
        closed: "This booking no longer accepts proof of payment. Message us on WhatsApp.",
        server: "We couldn't send the proof. Try again or send it to us on WhatsApp.",
      },
    },
    whatsapp: "Message on WhatsApp",
  },
  howItWorks: {
    title: "Booking is this simple",
    subtitle: "Three steps, and nothing to pay up front.",
    steps: [
      {
        title: "Choose and send",
        description:
          "Pick the service, the date and the vehicle. The calendar only shows the days we have free.",
      },
      {
        title: "We confirm",
        description:
          "You get your booking code and we message you on WhatsApp with the vehicle, the time and the final price.",
      },
      {
        title: "We pick you up",
        description:
          "The driver meets you at the agreed spot. If your flight is delayed, we adjust the time at no cost.",
      },
    ],
  },
  faq: {
    title: "Frequently asked questions",
    subtitle: "What people ask us most before booking.",
    items: [
      {
        question: "Do I have to pay anything online?",
        answer:
          "No. The website charges nothing: the form sends a request, and payment is arranged directly with us when the booking is confirmed.",
      },
      {
        question: "Is the price per person or per vehicle?",
        answer:
          "Transfers and daily rentals are charged per vehicle, whether two of you travel or six. Tours are charged per person.",
      },
      {
        question: "What happens if my flight is delayed?",
        answer:
          "If you give us your flight number we track it and adjust the pickup time at no extra cost. We also include 60 minutes of complimentary waiting time at the airport.",
      },
      {
        question: "Can I cancel or change the date?",
        answer:
          "Cancelling more than 48 hours in advance is free. Under 24 hours a charge of up to 50% may apply. Date changes depend on availability.",
      },
      {
        question: "What does the price include?",
        answer:
          "Driver, fuel, tolls and vehicle insurance. It does not include entrance fees, meals or gratuities unless stated in the service description.",
      },
      {
        question: "Do you have child seats?",
        answer:
          "Yes, but please request them when booking so we have them ready. Minors must travel with a responsible adult.",
      },
      {
        question: "What if we're a large group?",
        answer:
          "We have minivans and a coach. If the group doesn't fit in one vehicle, we arrange the trip with several. Message us on WhatsApp with the number of passengers.",
      },
      {
        question: "How far in advance should I book?",
        answer:
          "The earlier the better, especially in high season. Even so, we accept requests one day ahead and, if we have availability, we sort it out same-day on WhatsApp.",
      },
    ],
  },
  coverage: {
    title: "Where we take you",
    subtitle: "We cover the country's main tourist destinations.",
    note: "Your destination not on the list? Message us — we drive anywhere in the country.",
  },
  testimonials: {
    title: "What our customers say",
    subtitle: "Verified Google reviews.",
  },
  why: {
    title: "Why travel with us?",
    items: [
      {
        title: "Local drivers",
        description: "They know the routes, the timing and the best places to stop.",
      },
      {
        title: "Fixed price",
        description: "You get the amount before we leave. No hidden fees, no surprises.",
      },
      {
        title: "Flight tracking",
        description: "If your flight is delayed, we adjust the pickup at no extra cost.",
      },
      {
        title: "WhatsApp support",
        description: "One number to book, reschedule or ask anything.",
      },
    ],
  },
  reviews: {
    title: "What our customers say",
    subtitle: "Verified Google reviews",
    cta: "View on Google Maps",
    leaveReview: "Leave a review",
  },
  contact: {
    title: "Contact",
    subtitle: "We're available every day",
    whatsapp: "WhatsApp",
    email: "Email",
    phone: "Phone",
    address: "Location",
    hours: "Hours",
    writeUs: "Message us on WhatsApp",
    defaultMessage: "Hi, I'd like information about your transportation services.",
  },
  terms: {
    title: "Terms and Conditions",
    updated: "Last updated",
  },
  footer: {
    services: "Services",
    company: "Company",
    legal: "Legal",
    rights: "All rights reserved.",
    rnc: "Tax ID",
    builtWith: "Bookings managed online",
    adminPanel: "Admin panel",
  },
  common: {
    loading: "Loading…",
    currency: "US$",
    currencyNote:
      "Prices shown in US dollars, converted from Dominican pesos at RD$60 = US$1. Payment is made in pesos.",
    language: "Español",
  },
};
