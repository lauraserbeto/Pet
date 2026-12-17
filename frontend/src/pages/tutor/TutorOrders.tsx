import { OrdersPagination } from '../../components/orders/OrdersPagination';
import { useState, useEffect } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../contexts/AuthContext";
import { ShoppingBag, AlertCircle, RefreshCw, Store } from "lucide-react";
import { HamsterLoader } from "../../components/ui/HamsterLoader";
import { Button } from "../../components/ui/button";
import { OrderReviews } from "../../components/orders/OrderReviews";
import { SituationBanner } from "../../components/ui/situation-banner";
import { orderSituation } from "../../lib/orderProgress";
import { OrderThumbs } from "../../components/orders/ProductThumb";
import { paymentUrl } from "../../lib/services/paymentService";
import {
  orderService,
  formatBRL,
  formatOrderDate,
  type Order,
} from "../../lib/services/orderService";

function itemsTitle(order: Order) {
  const [first, ...rest] = order.items || [];
  if (!first) return "Itens sob processamento";
  const name = first.product?.name || "Produto";
  if (!rest.length) return name;
  return `${name} e mais ${rest.length} ${rest.length === 1 ? "produto" : "produtos"}`;
}

function OrderCard({ order }: { order: Order }) {
  const code = order.id.slice(0, 8).toUpperCase();
  const units = (order.items || []).reduce((sum, item) => sum + item.quantity, 0);
  return (
    <li className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <SituationBanner {...orderSituation(order.status)} />
      <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center">
        <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center">
          <OrderThumbs items={order.items || []} />
          <div className="min-w-0">
            <h2 className="line-clamp-2 break-words text-base font-bold text-slate-900">
              {itemsTitle(order)}
            </h2>
            {order.provider?.business_name && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-700">
                <Store className="size-4 shrink-0" aria-hidden="true" />
                {order.provider.business_name}
              </p>
            )}
            <p className="mt-1 text-sm text-slate-600">
              Pedido #{code} · {formatOrderDate(order.created_at)}
              {units > 0 && ` · ${units} ${units === 1 ? "unidade" : "unidades"}`}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-3 border-t border-slate-100 pt-4 md:items-end md:border-0 md:pt-0">
          <p className="text-xl font-extrabold text-slate-900 font-[family-name:var(--font-display)]">
            {formatBRL(order.total_price)}
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button asChild variant="soft">
              <Link to={`/tutor/pedidos/${order.id}`} aria-label={`Ver detalhes do pedido ${code}`}>
                Ver detalhes
              </Link>
            </Button>
            {/* Mesma hierarquia dos agendamentos: pagar é a ação primária (G13). */}
            {order.status === "AGUARDANDO_PAGAMENTO" && (
              <Button asChild>
                <Link to={paymentUrl([order.id])}>Pagar pedido</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
      <OrderReviews order={order} />
    </li>
  );
}

export function TutorOrders() {
  const { user, token } = useAuth();
  const [page, setPage] = useState(1);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["tutor-orders", user?.id, page],
    queryFn: ({ signal }) => orderService.listMyOrdersPage(page, signal),
    enabled: !!token && user?.role_id === 5,
  });

  const orders = data?.orders ?? [];
  useEffect(() => {
    if (data && page > Math.max(1, data.totalPages)) setPage(Math.max(1, data.totalPages));
  }, [data, page]);
  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Meus Pedidos</h1>
            <p className="text-slate-500 mt-2">
              Acompanhe suas compras e veja o que falta em cada pedido.
            </p>
          </div>
          <Link
            to="/shopping"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:border-slate-300 rounded-xl text-slate-700 font-semibold text-sm transition-colors shadow-sm self-start sm:self-auto"
          >
            <ShoppingBag className="w-4 h-4 text-slate-500" />
            Ir para o Shopping
          </Link>
        </div>

        {/* Estado 1: Loading */}
        {isLoading && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-12 flex justify-center items-center">
            <HamsterLoader message="Carregando seus pedidos..." size="sm" />
          </div>
        )}

        {/* Estado 2: Erro com retry */}
        {!isLoading && isError && (
          <div className="bg-white rounded-2xl shadow-sm border border-rose-100 p-10 text-center flex flex-col items-center">
            <div className="h-16 w-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mb-4">
              <AlertCircle size={32} />
            </div>
            <h3 className="text-xl font-semibold text-slate-800 mb-2">
              Não foi possível carregar seus pedidos
            </h3>
            <p className="text-slate-500 max-w-md mb-6 text-sm">
              {error instanceof Error
                ? error.message
                : "Houve uma instabilidade na conexão com o servidor. Por favor, tente novamente."}
            </p>
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-primary-500)] hover:bg-[var(--color-primary-400)] text-[var(--color-primary-950)] rounded-xl font-semibold text-sm transition-colors shadow-sm cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
              Tentar Novamente
            </button>
          </div>
        )}

        {/* Estado 3: Lista vazia */}
        {!isLoading && !isError && orders.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-dashed border-slate-300 p-12 text-center flex flex-col items-center">
            <div className="h-16 w-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mb-4">
              <ShoppingBag size={32} />
            </div>
            <h3 className="text-xl font-semibold text-slate-800 mb-2">Nenhum pedido encontrado</h3>
            <p className="text-slate-500 mb-6 max-w-md">
              Você ainda não realizou nenhuma compra em nosso shopping. Descubra produtos incríveis
              para o seu pet!
            </p>
            <Link
              to="/shopping"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-primary-500)] hover:bg-[var(--color-primary-400)] text-[var(--color-primary-950)] rounded-xl font-bold text-sm transition-colors shadow-sm"
            >
              <ShoppingBag className="w-4 h-4" />
              Explorar Shopping
            </Link>
          </div>
        )}

        {/* Estado 4: Sucesso com pedidos */}
        {!isLoading && !isError && orders.length > 0 && (
          <ul className="space-y-5">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </ul>
        )}
      {!isError && data && <OrdersPagination page={page} totalPages={data.totalPages} total={data.total} busy={isFetching} onPage={setPage} />}
      </div>
    </div>
  );
}
