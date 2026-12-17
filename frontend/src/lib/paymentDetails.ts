import { formatOrderDateTime } from "./services/orderService";
import type { OrderReceiptData } from "./services/paymentService";

export type Payment = OrderReceiptData["payment"];

const METHOD_TYPES: Record<string, string> = {
  credit_card: "Cartão de crédito",
  debit_card: "Cartão de débito",
  prepaid_card: "Cartão pré-pago",
  account_money: "Saldo do Mercado Pago",
  bank_transfer: "Pix",
  ticket: "Boleto",
};
const BRANDS: Record<string, string> = {
  visa: "Visa",
  debvisa: "Visa",
  master: "Mastercard",
  debmaster: "Mastercard",
  amex: "American Express",
  elo: "Elo",
  debelo: "Elo",
  hipercard: "Hipercard",
};

export const dateTime = (value: string) => {
  const { date, time } = formatOrderDateTime(value);
  return `${date} às ${time}`;
};

/** Dados do pagamento exibidos no detalhe do pedido e no comprovante. */
export function paymentRows(payment?: Payment): [string, string][] {
  if (payment?.provider === "SIMULATED") return [["Forma", "Pagamento simulado"]];
  const rows: [string, string][] = [];
  const details = payment?.details;
  if (details) {
    const type = (details.type && METHOD_TYPES[details.type]) || "Mercado Pago";
    const brand = details.method ? BRANDS[details.method] : undefined;
    const card = details.card_last_four ? `final ${details.card_last_four}` : "";
    rows.push(["Forma", [type, brand, card].filter(Boolean).join(" · ")]);
    if (details.approved_at) rows.push(["Aprovado em", dateTime(details.approved_at)]);
    if (details.type === "credit_card" && details.installments)
      rows.push(["Parcelas", details.installments === 1 ? "À vista" : `${details.installments}x`]);
  }
  if (payment?.transaction_id) rows.push(["Transação no Mercado Pago", payment.transaction_id]);
  if (!details)
    rows.push(["Observação", "Pedido pago. Os detalhes do pagamento não carregaram agora."]);
  return rows;
}
