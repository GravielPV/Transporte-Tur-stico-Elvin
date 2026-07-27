import type {
  BookingStatus,
  PaymentStatus,
  ServiceType,
  VehicleCategory,
} from "@/lib/types";

/**
 * Textos del panel, que es solo en español (lo usa el dueño del negocio, no
 * los visitantes). Están fuera de los componentes para que también los pueda
 * usar la exportación a CSV sin arrastrar React.
 */

export const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  completed: "Completada",
};

export const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  unpaid: "Sin pagar",
  proof_submitted: "Comprobante por revisar",
  verified: "Pago verificado",
  rejected: "Comprobante rechazado",
};

export const SERVICE_LABEL: Record<ServiceType, string> = {
  transfer: "Traslado",
  tour: "Excursión",
  daily_rental: "Renta por día",
};

export const CATEGORY_LABEL: Record<VehicleCategory, string> = {
  sedan: "Sedán",
  suv: "SUV",
  minivan: "Minivan",
  bus: "Autobús",
};
