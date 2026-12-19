import type { Appointment } from "./services/appointmentService";

type Item = Pick<Appointment, "status" | "start_time" | "payment_policy" | "payment">;

const started = (item: Item, now: number) => new Date(item.start_time).getTime() <= now;

/** O que o tutor ainda pode fazer. A API confere as mesmas regras. */
export function tutorActions(item: Item, now = Date.now()) {
  const future = !started(item, now);
  return {
    canPay:
      future &&
      item.status === "PENDENTE" &&
      item.payment_policy === "PRE_PAGO" &&
      !item.payment,
    // Pré-pago vencido sem pagamento ainda pode ser encerrado pelo tutor.
    canCancel: future
      ? ["PENDENTE", "AGUARDANDO_CONFIRMACAO", "CONFIRMADO"].includes(item.status)
      : item.status === "PENDENTE" && item.payment_policy === "PRE_PAGO",
  };
}

export type AppointmentTone = "waiting" | "action" | "success" | "ended";

/** Situação do agendamento em linguagem do tutor: o que aconteceu e o que vem depois. */
export function tutorSituation(
  item: Item,
  now = Date.now()
): { tone: AppointmentTone; title: string; message: string } {
  const past = started(item, now);
  const refunded = item.payment?.status === "REFUNDED" ? " O valor simulado foi devolvido." : "";
  switch (item.status) {
    case "PENDENTE":
      if (past)
        return {
          tone: "ended",
          title: "O horário já passou",
          message:
            item.payment_policy === "PRE_PAGO"
              ? "O pagamento não foi feito antes do início. Cancele esta solicitação e peça outro horário."
              : "O parceiro não confirmou antes do início. Peça outro horário em uma nova solicitação.",
        };
      if (item.payment_policy === "PRE_PAGO")
        return {
          tone: "action",
          title: "Falta o pagamento",
          message: "Pague para o parceiro poder confirmar o agendamento.",
        };
      return {
        tone: "waiting",
        title: "Aguardando o parceiro",
        message: "Solicitação enviada. Aguarde a confirmação do parceiro.",
      };
    case "AGUARDANDO_CONFIRMACAO":
      return past
        ? {
            tone: "ended",
            title: "O horário já passou",
            message: "O pagamento foi registrado, mas o parceiro não confirmou antes do início.",
          }
        : {
            tone: "waiting",
            title: "Aguardando o parceiro",
            message: "Pagamento registrado. Agora o parceiro precisa confirmar.",
          };
    case "CONFIRMADO":
      return past
        ? {
            tone: "success",
            title: "Horário do atendimento",
            message: "O parceiro marca como concluído quando o atendimento terminar.",
          }
        : {
            tone: "success",
            title: "Tudo certo com o seu agendamento",
            message: "O parceiro confirmou. Agora é só esperar o dia.",
          };
    case "CONCLUIDO":
      return {
        tone: "success",
        title: "Atendimento realizado",
        message: "Conte como foi: sua avaliação ajuda outros tutores.",
      };
    case "RECUSADO":
      return {
        tone: "ended",
        title: "O parceiro não pôde aceitar",
        message: `Tente outro horário ou outro parceiro.${refunded}`,
      };
    default:
      return {
        tone: "ended",
        title: "Este agendamento foi cancelado",
        message: `Se ainda precisar, faça uma nova solicitação.${refunded}`,
      };
  }
}

export type AppointmentStep = "Solicitação" | "Pagamento" | "Confirmação" | "Atendimento";

/** Etapas da reserva; null quando ela terminou sem atendimento. */
export function appointmentSteps(item: Item, now = Date.now()) {
  if (tutorSituation(item, now).tone === "ended") return null;
  const prepaid = item.payment_policy === "PRE_PAGO";
  const steps: AppointmentStep[] = prepaid
    ? ["Solicitação", "Pagamento", "Confirmação", "Atendimento"]
    : ["Solicitação", "Confirmação", "Atendimento"];
  const current =
    item.status === "PENDENTE"
      ? 1
      : item.status === "AGUARDANDO_CONFIRMACAO"
        ? steps.length - 2
        : item.status === "CONFIRMADO"
          ? steps.length - 1
          : steps.length;
  return { steps, current };
}
