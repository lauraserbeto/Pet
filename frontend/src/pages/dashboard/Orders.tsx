import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { AlertCircle, Clock, DollarSign, Package, RefreshCw, ShoppingBag } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  FilterSelect,
  ListCard,
  ListCell,
  ListMessage,
  ListRow,
  ListTable,
  SearchField,
} from '../../components/dashboard/ListCard';
import { ListPagination } from '../../components/dashboard/ListPagination';
import { PageHeader } from '../../components/dashboard/PageHeader';
import { StatCard } from '../../components/dashboard/StatCard';
import { ProductThumb } from '../../components/orders/ProductThumb';
import { Button } from '../../components/ui/button';
import { HamsterLoader } from '../../components/ui/HamsterLoader';
import { SituationPill } from '../../components/ui/situation-banner';
import { ApiError } from '../../lib/httpClient';
import { orderItemsTitle, storeOrderSituation } from '../../lib/orderProgress';
import {
  formatBRL,
  formatOrderDateTime,
  orderService,
  type Order,
} from '../../lib/services/orderService';

const STATUSES = ['AGUARDANDO_PAGAMENTO', 'PAGO', 'PREPARANDO', 'ENVIADO', 'CONCLUIDO', 'CANCELADO'];
const STATUS_OPTIONS: [string, string][] = [
  ['all', 'Todas as situações'],
  ...STATUSES.map((status): [string, string] => [status, storeOrderSituation(status).title]),
];
const COLUMNS = [
  { label: 'Pedido' },
  { label: 'Cliente' },
  { label: 'Data' },
  { label: 'Situação' },
  { label: 'Total', right: true },
  { label: 'Ações', right: true },
];

function OrderRow({ order }: { order: Order }) {
  const code = order.id.slice(0, 8).toUpperCase();
  const { date, time } = formatOrderDateTime(order.created_at);
  const { tone, title } = storeOrderSituation(order.status);
  const address = order.shipping_address;
  return (
    <ListRow>
      <ListCell wide>
        <div className="flex items-center gap-3 md:w-56">
          <ProductThumb src={order.items?.[0]?.product?.image_url} className="size-12 rounded-lg" />
          <div className="min-w-0">
            <p className="line-clamp-2 break-words font-bold text-slate-900">{orderItemsTitle(order)}</p>
            <p className="text-xs text-slate-600">#{code}</p>
          </div>
        </div>
      </ListCell>
      <ListCell label="Cliente">
        <p className="break-words font-medium text-slate-900">
          {order.customer?.full_name || order.customer?.email || 'Cliente'}
        </p>
        {address && (
          <p className="break-words text-xs text-slate-600">
            {address.bairro}, {address.cidade}/{address.estado}
          </p>
        )}
      </ListCell>
      <ListCell label="Data">
        <p className="text-slate-900">{date}</p>
        <p className="text-xs text-slate-600">{time}</p>
      </ListCell>
      <ListCell label="Situação">
        <SituationPill tone={tone} title={title} icon={tone === 'action' ? Package : undefined} />
      </ListCell>
      <ListCell label="Total" right>
        <span className="whitespace-nowrap font-bold text-slate-900">{formatBRL(order.total_price)}</span>
      </ListCell>
      <ListCell right wide>
        <Button asChild variant="soft" size="sm" className="max-md:w-full">
          <Link to={`/dashboard/orders/${order.id}`} aria-label={`Ver detalhes do pedido #${code}`}>
            Ver pedido
          </Link>
        </Button>
      </ListCell>
    </ListRow>
  );
}

export function Orders() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  // A busca vai à API: espera a pessoa parar de digitar.
  useEffect(() => {
    const term = searchTerm.trim();
    if (term === query) return;
    const timer = setTimeout(() => {
      setQuery(term);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm, query]);

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['provider-orders', user?.id, page, pageSize, query, status],
    queryFn: ({ signal }) =>
      orderService.listProviderOrdersPage(page, query, signal, {
        limit: pageSize,
        status: status === 'all' ? undefined : status,
      }),
    enabled: !!user,
    // Troca de página ou filtro sem piscar; nunca entre contas diferentes.
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === user?.id ? keepPreviousData(previous) : undefined,
  });
  const orders = data?.orders ?? [];
  const kpis = isError ? undefined : data?.summary;
  useEffect(() => {
    if (data && page > Math.max(1, data.totalPages)) setPage(Math.max(1, data.totalPages));
  }, [data, page]);
  const filtered = !!query || status !== 'all';

  // Tratamento específico de erro de parceiro não cadastrado (403)
  const isForbiddenError =
    error instanceof ApiError && (error.status === 403 || error.code === 'FORBIDDEN');

  return (
    <div className="min-w-0 space-y-6 pb-8">
      <PageHeader title="Pedidos" description="Veja o que separar e para onde cada pedido vai." />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Em andamento"
          value={kpis?.pendingOrders ?? '—'}
          icon={Clock}
          tone="action"
          hint="De aguardando pagamento até enviado."
        />
        <StatCard
          title="Total de pedidos"
          value={kpis?.totalOrders ?? '—'}
          icon={ShoppingBag}
          hint="Desde o início da loja."
        />
        <StatCard
          title="Vendas reconhecidas no mês"
          value={kpis ? formatBRL(kpis.monthlyRevenue) : '—'}
          icon={DollarSign}
          hint="Pedidos pagos criados neste mês."
        />
      </div>

      <ListCard
        title="Lista de pedidos"
        search={
          <SearchField
            label="Buscar pedidos por ID ou cliente"
            placeholder="Buscar por ID do pedido ou cliente"
            value={searchTerm}
            onChange={setSearchTerm}
          />
        }
        filters={
          <FilterSelect
            label="Filtrar por situação"
            value={status}
            onChange={(value) => { setStatus(value); setPage(1); }}
            options={STATUS_OPTIONS}
          />
        }
      >
        {isLoading ? (
          <HamsterLoader message="Carregando pedidos da loja..." size="sm" />
        ) : isError ? (
          <ListMessage alert>
            <AlertCircle className="h-10 w-10 text-red-600" aria-hidden="true" />
            <h3 className="text-lg font-bold text-slate-900">
              {isForbiddenError ? 'Acesso restrito' : 'Falha ao carregar pedidos'}
            </h3>
            <p className="max-w-md text-sm">
              {isForbiddenError
                ? 'Esta área é exclusiva para parceiros comerciais cadastrados e aprovados.'
                : error instanceof Error
                ? error.message
                : 'Não foi possível carregar os pedidos da loja. Verifique sua conexão e tente novamente.'}
            </p>
            {!isForbiddenError && (
              <Button className="mt-2" onClick={() => refetch()} disabled={isFetching}>
                <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} aria-hidden="true" />
                Tentar novamente
              </Button>
            )}
          </ListMessage>
        ) : orders.length === 0 ? (
          <ListMessage>
            <ShoppingBag className="h-10 w-10 text-[var(--color-secondary-700)]" aria-hidden="true" />
            {query ? (
              <p>Nenhum pedido encontrado para "{query}"{status !== 'all' && ' nesta situação'}.</p>
            ) : filtered ? (
              <p>Nenhum pedido nesta situação.</p>
            ) : (
              <>
                <p className="font-medium">Nenhum pedido recebido ainda.</p>
                <p className="text-sm">Os pedidos feitos no Shopping aparecerão aqui.</p>
              </>
            )}
          </ListMessage>
        ) : (
          <ListTable columns={COLUMNS}>
            {orders.map((order) => <OrderRow key={order.id} order={order} />)}
          </ListTable>
        )}
        {!isError && !!data?.total && (
          <ListPagination
            page={page}
            pageSize={pageSize}
            total={data.total}
            nouns={['pedido', 'pedidos']}
            busy={isFetching}
            onPage={setPage}
            onPageSize={(size) => { setPageSize(size); setPage(1); }}
          />
        )}
      </ListCard>
    </div>
  );
}

export default Orders;
