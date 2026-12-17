import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { CreditCard } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { paymentRows } from "../../lib/paymentDetails";
import type { Order } from "../../lib/services/orderService";
import { paymentConfirmed, paymentService, paymentUrl } from "../../lib/services/paymentService";
import { Button } from "../ui/button";
import { InfoCard, InfoRows } from "../ui/info-card";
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
    <InfoCard icon={CreditCard} title="Pagamento" tone="orange">
      {order.status === "AGUARDANDO_PAGAMENTO" ? (
        <p className="text-slate-700">Este pedido ainda não foi pago.</p>
      ) : !paid ? (
        <p className="text-slate-700">Este pedido foi cancelado e não pode mais ser pago.</p>
      ) : receipt.isPending ? (
        <p role="status" className="text-slate-600">
          Carregando dados do pagamento...
        </p>
      ) : (
        <InfoRows rows={paymentRows(receipt.data?.payment)} />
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
    </InfoCard>
  );
}
