import { useState } from "react";
import { createPortal } from "react-dom";
import { useQuery } from "@tanstack/react-query";
import { Download, Printer } from "lucide-react";
import logo from "../../assets/pet+/logo-horizontal.png";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../ui/dialog";
import { HamsterLoader } from "../ui/HamsterLoader";
import {
  formatBRL,
  formatOrderDateTime,
  formatShippingAddress,
  type Order,
} from "../../lib/services/orderService";
import { paymentService, type OrderReceiptData } from "../../lib/services/paymentService";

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

function methodLabel(details: NonNullable<OrderReceiptData["payment"]["details"]>) {
  const type = (details.type && METHOD_TYPES[details.type]) || "Mercado Pago";
  const brand = details.method ? BRANDS[details.method] : undefined;
  const card = details.card_last_four ? `final ${details.card_last_four}` : "";
  return [type, brand, card].filter(Boolean).join(" · ");
}

const dateTime = (value: string) => {
  const { date, time } = formatOrderDateTime(value);
  return `${date} às ${time}`;
};

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-6 py-1.5">
      <dt className="shrink-0 text-slate-600">{label}</dt>
      <dd className="min-w-0 break-words text-right font-medium text-slate-900">{children}</dd>
    </div>
  );
}

function ReceiptSheet({ order, payment }: { order: Order; payment?: OrderReceiptData["payment"] }) {
  const address = formatShippingAddress(order.shipping_address);
  const details = payment?.details;
  return (
    <div className="space-y-5 bg-white text-sm text-slate-800">
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <img src={logo} alt="Pet+" className="h-12 w-auto" />
        <div className="text-right">
          <p className="text-lg font-bold text-slate-900 font-[family-name:var(--font-display)]">
            Comprovante do pedido
          </p>
          <p className="text-slate-600">#{order.id.slice(0, 8).toUpperCase()}</p>
        </div>
      </div>

      <dl>
        <Row label="Loja">{order.provider?.business_name || "Pet+ Shopping"}</Row>
        {order.customer?.full_name && <Row label="Cliente">{order.customer.full_name}</Row>}
        <Row label="Pedido feito em">{dateTime(order.created_at)}</Row>
        {address && <Row label="Entrega">{address.join(", ")}</Row>}
      </dl>

      <table className="w-full border-y border-slate-200">
        <thead>
          <tr className="text-left text-slate-600">
            <th scope="col" className="py-2 font-medium">Item</th>
            <th scope="col" className="px-2 py-2 text-right font-medium">Qtd.</th>
            <th scope="col" className="py-2 text-right font-medium">Valor</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.id} className="border-t border-slate-100 align-top">
              <td className="break-words py-2">{item.product?.name || "Produto"}</td>
              <td className="px-2 py-2 text-right">{item.quantity}</td>
              <td className="whitespace-nowrap py-2 text-right">{formatBRL(item.line_total)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex items-baseline justify-between gap-4">
        <span className="font-bold text-slate-900">Total pago</span>
        <span className="text-xl font-extrabold text-slate-900">{formatBRL(order.total_price)}</span>
      </div>

      <div className="rounded-xl border border-slate-200 p-4">
        <p className="mb-1 font-bold text-slate-900">Pagamento</p>
        {payment?.provider === "SIMULATED" ? (
          <p>Pagamento simulado.</p>
        ) : (
          <dl>
            {details && <Row label="Forma">{methodLabel(details)}</Row>}
            {details?.approved_at && <Row label="Aprovado em">{dateTime(details.approved_at)}</Row>}
            {details?.type === "credit_card" && !!details.installments && (
              <Row label="Parcelas">
                {details.installments === 1 ? "À vista" : `${details.installments}x`}
              </Row>
            )}
            {payment?.transaction_id && (
              <Row label="Transação no Mercado Pago">{payment.transaction_id}</Row>
            )}
            {!details && (
              <p className="pt-1 text-slate-600">
                Os detalhes do pagamento não carregaram agora. O pedido consta como pago no Pet+.
              </p>
            )}
          </dl>
        )}
      </div>

      <p className="text-xs text-slate-600">
        Ambiente de teste, sem cobrança real. Este comprovante não é documento fiscal.
      </p>
    </div>
  );
}

/** Botão e folha do comprovante. O PDF sai pela impressão do próprio navegador. */
export function OrderReceipt({ order }: { order: Order }) {
  const [open, setOpen] = useState(false);
  const receipt = useQuery({
    queryKey: ["order-receipt", order.id],
    queryFn: () => paymentService.receipt(order.id),
    enabled: open,
    retry: false,
    staleTime: 60_000,
  });
  // Sem resposta da API, o comprovante sai com os dados do pedido já na tela.
  const sheet = (
    <ReceiptSheet order={receipt.data?.order ?? order} payment={receipt.data?.payment} />
  );

  return (
    <>
      <Button variant="outline" className="w-full gap-2" onClick={() => setOpen(true)}>
        <Download className="h-4 w-4" aria-hidden="true" />
        Baixar comprovante
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
          <DialogTitle className="pr-8">Comprovante</DialogTitle>
          <DialogDescription>
            Na janela de impressão, escolha “Salvar como PDF” para guardar o arquivo.
          </DialogDescription>
          {receipt.isLoading ? (
            <HamsterLoader size="sm" message="Montando o comprovante..." />
          ) : (
            <>
              <div className="rounded-xl border border-slate-200 p-4 sm:p-6">{sheet}</div>
              <Button className="w-full gap-2" onClick={() => window.print()}>
                <Printer className="h-4 w-4" aria-hidden="true" />
                Imprimir ou salvar em PDF
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
      {/* Cópia fora do modal: é a única parte que vai para o papel. */}
      {open &&
        !receipt.isLoading &&
        createPortal(
          <div className="print-sheet" aria-hidden="true">
            {sheet}
          </div>,
          document.body
        )}
    </>
  );
}
