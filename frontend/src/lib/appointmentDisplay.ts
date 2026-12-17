import { appointmentDate, appointmentMoney } from "./appointmentBooking";
import { tutorSituation } from "./appointmentProgress";
import type { Appointment } from "./services/appointmentService";

export const isHotelService = (item: Appointment) =>
  ["BOARDING", "DAYCARE"].includes(item.service?.category || "");

export function paymentLabel(item: Appointment) {
  if (item.payment?.status === "REFUNDED")
    return `Estornado (simulado): ${appointmentMoney(item.payment.amount)}`;
  if (item.payment?.status === "APPROVED") return "Pago (simulado)";
  if (item.payment_policy === "PRESENCIAL") return "Presencial";
  if (item.status === "PENDENTE") return "Aguardando pagamento";
  if (["CANCELADO", "RECUSADO"].includes(item.status)) return "Não pago online";
  return "Pagamento não registrado";
}

/** "18/12/2026, das 09:00 às 10:00" no mesmo dia; com os dois dias quando vira a data. */
export function appointmentPeriod(item: Pick<Appointment, "start_time" | "end_time">) {
  const start = new Date(item.start_time);
  const end = new Date(item.end_time);
  if (start.toDateString() !== end.toDateString())
    return `${appointmentDate(item.start_time)} até ${appointmentDate(item.end_time)}`;
  const time = (date: Date) =>
    date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return `${start.toLocaleDateString("pt-BR")}, das ${time(start)} às ${time(end)}`;
}

/** Em aberto primeiro, do mais próximo ao mais distante; depois o histórico, do mais recente. */
export function splitAppointments(items: Appointment[], now = Date.now()) {
  const start = (item: Appointment) => new Date(item.start_time).getTime();
  const closed = (item: Appointment) =>
    item.status === "CONCLUIDO" || tutorSituation(item, now).tone === "ended";
  return {
    open: items.filter((item) => !closed(item)).sort((a, b) => start(a) - start(b)),
    past: items.filter(closed).sort((a, b) => start(b) - start(a)),
  };
}
