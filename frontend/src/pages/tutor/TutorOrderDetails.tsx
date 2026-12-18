import { useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Store } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { OrderDelivery } from "../../components/orders/OrderDelivery";
import { OrderItems } from "../../components/orders/OrderItems";
import { OrderPayment } from "../../components/orders/OrderPayment";
import { OrderReviews } from "../../components/orders/OrderReviews";
import { SituationBanner } from "../../components/ui/situation-banner";
import { OrderSteps } from "../../components/orders/OrderSteps";
import { TutorCancelOrder } from "../../components/orders/TutorCancelOrder";
import { BackLink } from "../../components/ui/back-link";
import { Button } from "../../components/ui/button";
import { HamsterLoader } from "../../components/ui/HamsterLoader";
import { ApiError } from "../../lib/httpClient";
import { orderSituation, orderStep } from "../../lib/orderProgress";
import { formatOrderDateTime, type Order } from "../../lib/services/orderService";
import { paymentService } from "../../lib/services/paymentService";

export function TutorOrderDetails() {
  const { orderId = "" } = useParams();
  const { user, token } = useAuth();
  const query = useQuery({
    queryKey: ["tutor-orders", user?.id, "detail", orderId],
    queryFn: async () => (await paymentService.status(orderId)).order,
    enabled: !!token && user?.role_id === 5 && !!orderId,
    // Ao abrir, sempre confere: a situação pode ter mudado do outro lado.
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });
  const missing = query.error instanceof ApiError && [400, 404].includes(query.error.status);

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-5">
        <BackLink to="/tutor/pedidos">Voltar para Meus Pedidos</BackLink>
        {query.data ? (
          <Details order={query.data} />
        ) : query.isError ? (
          <div role="alert" className="space-y-4 rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <h1 className="text-xl font-bold text-slate-900">
              {missing ? "Pedido não encontrado" : "Não foi possível carregar o pedido"}
            </h1>
            <p className="text-slate-600">
              {missing
                ? "Confira a lista de pedidos da sua conta."
                : "Verifique sua conexão e tente novamente."}
            </p>
            {!missing && (
              <Button disabled={query.isFetching} onClick={() => void query.refetch()}>
                Tentar novamente
              </Button>
            )}
          </div>
        ) : (
          <HamsterLoader message="Carregando pedido..." />
        )}
      </div>
    </div>
  );
}

function Details({ order }: { order: Order }) {
  const placed = formatOrderDateTime(order.created_at);
  return (
    <>
      <header>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Pedido #{order.id.slice(0, 8).toUpperCase()}
        </h1>
        <p className="mt-1 text-slate-600">
          Feito em {placed.date} às {placed.time}
        </p>
      </header>

      <section
        aria-label="Situação do pedido"
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <SituationBanner {...orderSituation(order.status)} large />
        {orderStep(order.status) !== null && (
          <div className="p-6 sm:px-4 sm:py-8">
            <OrderSteps status={order.status} />
          </div>
        )}
        <TutorCancelOrder order={order} />
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <OrderDelivery address={order.shipping_address} />
        <OrderPayment order={order} />
      </div>

      <OrderItems
        order={order}
        subtitle={
          order.provider?.business_name && (
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-600">
              <Store className="size-4 shrink-0" aria-hidden="true" />
              {order.provider.business_name}
            </p>
          )
        }
      >
        <OrderReviews order={order} />
      </OrderItems>
    </>
  );
}
