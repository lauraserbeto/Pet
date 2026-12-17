import type { SituationTone } from "../components/ui/situation-banner";
import { getOrderStatusLabel } from "./services/orderService";

/** Situação do pedido em linguagem do tutor: o que aconteceu e o que vem depois. */
export function orderSituation(status: string): {
  tone: SituationTone;
  title: string;
  message: string;
} {
  switch (status) {
    case "AGUARDANDO_PAGAMENTO":
      return {
        tone: "action",
        title: "Falta o pagamento",
        message: "Pague para a loja poder preparar o seu pedido.",
      };
    case "PAGO":
      return {
        tone: "success",
        title: "Pagamento confirmado",
        message: "Agora é com a loja: ela prepara o pedido e combina a entrega com você.",
      };
    case "PREPARANDO":
      return {
        tone: "progress",
        title: "Pedido em preparação",
        message: "A loja está separando os seus produtos.",
      };
    case "ENVIADO":
      return {
        tone: "progress",
        title: "Pedido enviado",
        message: "Os produtos já saíram da loja.",
      };
    case "CONCLUIDO":
      return {
        tone: "success",
        title: "Pedido concluído",
        message: "Conte como foi: sua avaliação ajuda outros tutores.",
      };
    case "CANCELADO":
      return {
        tone: "ended",
        title: "Pedido cancelado",
        message: "Se ainda precisar dos produtos, faça um novo pedido no Shopping.",
      };
    default:
      return {
        tone: "progress",
        title: getOrderStatusLabel(status),
        message: "Acompanhe por aqui as próximas atualizações.",
      };
  }
}

/** Índice da etapa em andamento (5 = tudo concluído); null quando não há etapas a mostrar. */
export function orderStep(status: string): number | null {
  const steps: Record<string, number> = {
    AGUARDANDO_PAGAMENTO: 1,
    PAGO: 2,
    PREPARANDO: 2,
    ENVIADO: 3,
    CONCLUIDO: 5,
  };
  return steps[status] ?? null;
}
