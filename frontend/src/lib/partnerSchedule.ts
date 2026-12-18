import { addDays, startOfDay, startOfWeek } from "date-fns";
import type { SituationTone } from "../components/ui/situation-banner";
import type { Appointment, PartnerAppointmentStatus } from "./services/appointmentService";

export function scheduleDays(date: Date, view: "day" | "week") {
  const start = view === "week" ? startOfWeek(date, { weekStartsOn: 1 }) : startOfDay(date);
  return Array.from({ length: view === "week" ? 7 : 1 }, (_, index) => addDays(start, index));
}

// Intervalos semiabertos: terminar à meia-noite não ocupa o dia seguinte.
export function appointmentsOnDay(items: Appointment[], day: Date) {
  const from = startOfDay(day).getTime(),
    to = addDays(startOfDay(day), 1).getTime();
  return items
    .filter(
      (item) => new Date(item.start_time).getTime() < to && new Date(item.end_time).getTime() > from
    )
    .sort(
      (a, b) =>
        new Date(a.start_time).getTime() - new Date(b.start_time).getTime() ||
        a.id.localeCompare(b.id)
    );
}

export function partnerCanTransition(
  item: Appointment,
  target: PartnerAppointmentStatus,
  now: number
) {
  const start = new Date(item.start_time).getTime();
  if (!Number.isFinite(start)) return false;
  if (
    item.payment_policy === "PRE_PAGO" &&
    ["AGUARDANDO_CONFIRMACAO", "CONFIRMADO"].includes(item.status) &&
    item.payment?.status !== "APPROVED"
  )
    return false;
  // Pré-pago que venceu sem pagamento: a única saída do parceiro é encerrar.
  if (
    target === "RECUSADO" &&
    item.status === "PENDENTE" &&
    item.payment_policy === "PRE_PAGO" &&
    now >= start
  )
    return true;
  if (target === "CONFIRMADO" || target === "RECUSADO")
    return (
      (item.status === "PENDENTE" && item.payment_policy === "PRESENCIAL") ||
      (item.status === "AGUARDANDO_CONFIRMACAO" && item.payment_policy === "PRE_PAGO")
    );
  if (target === "CANCELADO") return item.status === "CONFIRMADO" && now < start;
  return item.status === "CONFIRMADO" && now >= start;
}

/** Situação do agendamento em linguagem do parceiro: o que é e o que fazer. */
export function partnerSituation(
  item: Appointment,
  now: number
): { tone: SituationTone; title: string; message: string } {
  const started = new Date(item.start_time).getTime() <= now;
  switch (item.status) {
    case "PENDENTE":
      if (item.payment_policy === "PRE_PAGO" && started)
        return {
          tone: "ended",
          title: "O tutor não pagou a tempo",
          message: "O horário já começou. Recuse para encerrar a solicitação.",
        };
      if (item.payment_policy === "PRE_PAGO")
        return {
          tone: "waiting",
          title: "Aguardando pagamento do tutor",
          message: "Você poderá responder depois que ele pagar.",
        };
      return {
        tone: "action",
        title: "Nova solicitação",
        message: started
          ? "O horário já começou. Confira com o tutor antes de responder."
          : "Pagamento presencial, direto com você.",
      };
    case "AGUARDANDO_CONFIRMACAO":
      return {
        tone: "action",
        title: "Nova solicitação",
        message: "O tutor já pagou e espera sua resposta.",
      };
    case "CONFIRMADO":
      return {
        tone: "success",
        title: "Confirmado",
        message: started
          ? "Quando o atendimento terminar, marque como concluído."
          : "O tutor já sabe que você vai atender.",
      };
    case "CONCLUIDO":
      return { tone: "success", title: "Concluído", message: "Atendimento realizado." };
    case "RECUSADO":
      return { tone: "ended", title: "Recusado", message: "Você não aceitou esta solicitação." };
    default:
      return { tone: "ended", title: "Cancelado", message: "Este atendimento não vai acontecer." };
  }
}

export function appointmentSnapshot(item: Appointment) {
  return JSON.stringify([
    item.status,
    item.total_price,
    item.start_time,
    item.end_time,
    item.service_id,
    item.pet_id,
    item.payment_policy,
    item.payment?.status,
    item.payment?.amount,
  ]);
}
