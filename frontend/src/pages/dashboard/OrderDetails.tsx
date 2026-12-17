import { useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Package, User } from "lucide-react";
import { OrderDelivery } from "../../components/orders/OrderDelivery";
import { OrderItems } from "../../components/orders/OrderItems";
import { OrderSteps } from "../../components/orders/OrderSteps";
import { StoreOrderAction } from "../../components/orders/StoreOrderAction";
import { BackLink } from "../../components/ui/back-link";
import { Button } from "../../components/ui/button";
import { HamsterLoader } from "../../components/ui/HamsterLoader";
import { InfoCard, InfoRows } from "../../components/ui/info-card";
import { SituationBanner } from "../../components/ui/situation-banner";
import { useAuth } from "../../contexts/AuthContext";
import { orderStep, storeOrderSituation } from "../../lib/orderProgress";
import { formatOrderDateTime, orderService, type Order } from "../../lib/services/orderService";

/** Pedido recebido, visto pelo lojista. */
export function OrderDetails() {
  const { orderId = "" } = useParams();
  const { user } = useAuth();
  // A busca da loja aceita o número completo do pedido; não há rota de um pedido só.
  const query = useQuery({
    queryKey: ["provider-orders", user?.id, "detail", orderId],
    queryFn: async ({ signal }) => {
      const { orders } = await orderService.listProviderOrdersPage(1, orderId, signal);
      return orders.find((order) => order.id === orderId) ?? null;
    },
    enabled: !!user && !!orderId,
    // Ao abrir, sempre confere: a situação pode ter mudado do outro lado.
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  return (
    <div className="min-w-0 max-w-5xl space-y-5 pb-8">
      <BackLink to="/dashboard/orders">Voltar para Pedidos</BackLink>
      {query.data ? (
        <Details order={query.data} />
      ) : query.isPending ? (
        <HamsterLoader message="Carregando pedido..." />
      ) : (
        <div
          role="alert"
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-8 text-center"
        >
          <h1 className="text-xl font-bold text-slate-900">
            {query.isError ? "Não foi possível carregar o pedido" : "Pedido não encontrado"}
          </h1>
          <p className="text-slate-600">
            {query.isError
              ? "Verifique sua conexão e tente novamente."
              : "Confira a lista de pedidos da sua loja."}
          </p>
          {query.isError && (
            <Button disabled={query.isFetching} onClick={() => void query.refetch()}>
              Tentar novamente
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function Details({ order }: { order: Order }) {
  const placed = formatOrderDateTime(order.created_at);
  const situation = storeOrderSituation(order.status);
  const customer: [string, string][] = [["Nome", order.customer?.full_name || "Não informado"]];
  if (order.customer?.phone) customer.push(["Telefone", order.customer.phone]);
  if (order.customer?.email) customer.push(["E-mail", order.customer.email]);
  return (
    <>
      <header>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Pedido #{order.id.slice(0, 8).toUpperCase()}
        </h1>
        <p className="mt-1 text-slate-600">
          Recebido em {placed.date} às {placed.time}
        </p>
      </header>
      <section
        aria-label="Situação do pedido"
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <SituationBanner
          {...situation}
          icon={situation.tone === "action" ? Package : undefined}
          large
        />
        {orderStep(order.status) !== null && (
          <div className="p-6 sm:px-4 sm:py-8">
            <OrderSteps status={order.status} />
          </div>
        )}
        <StoreOrderAction order={order} />
      </section>
      <div className="grid gap-5 md:grid-cols-2">
        <OrderDelivery address={order.shipping_address} note="Combine a entrega com o cliente." />
        <InfoCard icon={User} title="Cliente" tone="orange">
          <InfoRows rows={customer} />
        </InfoCard>
      </div>
      <OrderItems order={order} totalLabel="Total do pedido" showSku />
    </>
  );
}
