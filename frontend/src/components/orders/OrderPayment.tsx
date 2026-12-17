import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { CreditCard } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { paymentRows } from "../../lib/paymentDetails";
import type { Order } from "../../lib/services/orderService";
import { paymentConfirmed, paymentService, paymentUrl } from "../../lib/services/paymentService";
import { Button } from "../ui/button";
import { OrderReceipt } from "./OrderReceipt";

/** Como o pedido foi pago, com o comprovante; antes disso, o botão de pagar. */
export function OrderPayment({ order }: { order: Order }) {
  const { user } = useAuth();
  const paid = paymentConfirmed(order.status);
  // Mesma consulta do comprovante. Falha aqui não esconde que o pedido está pago.
  const receipt = useQuery({
    queryKey: ["order-receipt", user?.id, order.id],
    queryFn: () => paymentService.receipt(order.id),
    enabled: paid,
    staleTime: 5 * 60_000,
    retry: false,
  });

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="flex items-center gap-3 text-lg font-bold text-slate-900">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-50)] text-[var(--color-primary-700)]">
          <CreditCard className="size-5" aria-hidden="true" />
        </span>
        Pagamento
      </h2>
      {order.status === "AGUARDANDO_PAGAMENTO" ? (
        <p className="text-slate-700">Este pedido ainda não foi pago.</p>
      ) : !paid ? (
        <p className="text-slate-700">Este pedido foi cancelado e não pode mais ser pago.</p>
      ) : receipt.isPending ? (
        <p role="status" className="text-slate-600">
          Carregando dados do pagamento...
        </p>
      ) : (
        <dl className="space-y-2 text-sm">
          {paymentRows(receipt.data?.payment).map(([label, value]) => (
            <div key={label} className="flex flex-wrap justify-between gap-x-4">
              <dt className="text-slate-600">{label}</dt>
              <dd className="break-words font-semibold text-slate-900">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {order.status === "AGUARDANDO_PAGAMENTO" && (
        <Button asChild className="mt-auto w-full">
          <Link to={paymentUrl([order.id])}>Pagar pedido</Link>
        </Button>
      )}
      {paid && (
        <div className="mt-auto">
          <OrderReceipt order={order} />
        </div>
      )}
    </section>
  );
}
