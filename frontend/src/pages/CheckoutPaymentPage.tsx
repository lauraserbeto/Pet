import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { refreshOrderHistory } from '../lib/orderCache';
import {
  AlertCircle,
  Ban,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  Loader2,
  MapPin,
  Package,
  RefreshCw,
  ShieldCheck,
  Store,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { HamsterLoader } from '../components/ui/HamsterLoader';
import { formatBRL, formatShippingAddress, orderService, type Order } from '../lib/services/orderService';
import { paymentConfirmed, paymentService } from '../lib/services/paymentService';
import { cn } from '../lib/utils';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Depois disso a tela avisa que a confirmação está demorando. */
const SLOW_CONFIRMATION_MS = 60_000;

type Stage = 'paid' | 'unavailable' | 'review' | 'processing' | 'opened' | 'rejected' | 'awaiting';

const STAGES: Record<Stage, { label: string; icon: LucideIcon; className: string }> = {
  paid: { label: 'Pago', icon: CheckCircle2, className: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
  unavailable: { label: 'Pedido indisponível para pagamento', icon: Ban, className: 'border-slate-200 bg-slate-50 text-slate-700' },
  review: { label: 'Pagamento em análise', icon: Clock, className: 'border-amber-200 bg-amber-50 text-amber-900' },
  processing: { label: 'Aguardando confirmação do pagamento', icon: Loader2, className: 'border-sky-200 bg-sky-50 text-sky-800' },
  opened: { label: 'Pagamento aberto em outra aba', icon: ExternalLink, className: 'border-sky-200 bg-sky-50 text-sky-800' },
  rejected: { label: 'Pagamento recusado. Você pode tentar novamente.', icon: XCircle, className: 'border-rose-200 bg-rose-50 text-rose-800' },
  awaiting: { label: 'Aguardando pagamento', icon: Clock, className: 'border-amber-200 bg-amber-50 text-amber-900' },
};

const STEPS = ['Pedido criado', 'Pagamento', 'Confirmação'];

/** current = passo em andamento; 3 = todos concluídos. */
function Progress({ current }: { current: number }) {
  return (
    <ol aria-label="Etapas do pagamento" className="flex items-start">
      {STEPS.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={step} aria-current={active ? 'step' : undefined} className="relative flex flex-1 flex-col items-center gap-2 text-center">
            {index > 0 && (
              <span
                aria-hidden="true"
                className={cn('absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2', done || active ? 'bg-emerald-500' : 'bg-slate-200')}
              />
            )}
            <span
              className={cn(
                'relative z-10 flex size-8 items-center justify-center rounded-full border-2 text-sm font-bold',
                done && 'border-emerald-500 bg-emerald-500 text-white',
                active && 'border-[var(--color-primary-500)] bg-white text-[var(--color-primary-700)]',
                !done && !active && 'border-slate-200 bg-white text-slate-500',
              )}
            >
              {done ? <Check className="size-4" aria-hidden="true" /> : index + 1}
            </span>
            <span className={cn('text-xs sm:text-sm', done || active ? 'font-semibold text-slate-800' : 'text-slate-600')}>
              {step}
              {done && <span className="sr-only"> (concluído)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function OrderItems({ order }: { order: Order }) {
  if (!order.items?.length) return null;
  return (
    <ul className="divide-y divide-slate-100">
      {order.items.map((item) => (
        <li key={item.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
          <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-white">
            {item.product?.image_url
              ? <img src={item.product.image_url} alt="" className="size-full object-contain" />
              : <Package className="size-6 text-slate-400" aria-hidden="true" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-sm font-medium text-slate-800">{item.product?.name || 'Produto'}</p>
            <p className="mt-0.5 text-sm text-slate-600">{item.quantity} × {formatBRL(item.unit_price)}</p>
          </div>
          <p className="shrink-0 text-sm font-semibold text-slate-900">{formatBRL(item.line_total)}</p>
        </li>
      ))}
    </ul>
  );
}

export function CheckoutPaymentPage() {
  const [params] = useSearchParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [busyOrder, setBusyOrder] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');
  // Pedidos abertos no Mercado Pago nesta tela, com o status que tinham na hora.
  // Quando o status muda, vale a resposta nova do servidor.
  const [opened, setOpened] = useState<Record<string, string | null>>({});
  const [slow, setSlow] = useState(false);
  const storageKey = `petplus-payment-orders:${user?.id}`;
  const orderIds = useMemo(() => {
    const explicit = params.get('orders');
    const returned = params.get('orderId');
    let stored: string[] = [];
    try {
      const parsed: unknown = JSON.parse(sessionStorage.getItem(storageKey) || '[]');
      if (Array.isArray(parsed)) stored = parsed.filter((id): id is string => typeof id === 'string' && uuid.test(id));
    } catch { /* Sessão inválida: usar apenas o ID recebido na URL. */ }
    const ids = explicit ? explicit.split(',') : returned && stored.includes(returned) ? stored : [returned || ''];
    return Array.from(new Set(ids.filter((id) => uuid.test(id))));
  }, [params, storageKey]);

  const configuration = useQuery({
    queryKey: ['payment-config'], queryFn: paymentService.configuration, staleTime: 30000,
  });
  const payments = useQuery({
    queryKey: ['checkout-payments', user?.id, ...orderIds],
    queryFn: () => Promise.all(orderIds.map((orderId) => paymentService.status(orderId))),
    enabled: orderIds.length > 0,
    refetchInterval: (query) => query.state.data?.some(({ order }) => order.status === 'AGUARDANDO_PAGAMENTO') ? 4000 : false,
    retry: 1,
  });
  useEffect(() => { if (payments.data) void refreshOrderHistory(queryClient, user?.id); }, [payments.data, queryClient, user?.id]);

  function stageOf(order: Order, paymentStatus: string | null): Stage {
    if (paymentConfirmed(order.status)) return 'paid';
    if (order.status !== 'AGUARDANDO_PAGAMENTO') return 'unavailable';
    if (paymentStatus === 'REVIEW_REQUIRED') return 'review';
    // O retorno do navegador não comprova o pagamento: só muda o texto de espera.
    const returnedAwaitingWebhook = params.get('orderId') === order.id &&
      ['approved', 'pending', 'in_process'].includes(params.get('collection_status') || params.get('status') || '') &&
      (!paymentStatus || paymentStatus === 'CREATED');
    if (returnedAwaitingWebhook || ['PENDING', 'IN_PROCESS', 'AUTHORIZED', 'APPROVED'].includes(paymentStatus || '')) return 'processing';
    if (order.id in opened && (opened[order.id] ?? 'CREATED') === (paymentStatus ?? 'CREATED')) return 'opened';
    return ['REJECTED', 'CANCELLED'].includes(paymentStatus || '') ? 'rejected' : 'awaiting';
  }

  const rows = (payments.data ?? []).map(({ order, paymentStatus }) => ({ order, paymentStatus, stage: stageOf(order, paymentStatus) }));
  const allPaid = rows.length > 0 && rows.every(({ stage }) => stage === 'paid');
  const toPay = rows.filter(({ stage }) => ['awaiting', 'rejected', 'opened'].includes(stage));
  const confirming = rows.some(({ stage }) => stage === 'processing' || stage === 'review');
  const waitingOnly = confirming && toPay.length === 0;
  const isMercadoPago = configuration.data?.provider === 'MERCADO_PAGO';
  const total = rows.filter(({ stage }) => stage !== 'unavailable').reduce((sum, { order }) => sum + Number(order.total_price), 0);

  useEffect(() => {
    setSlow(false);
    if (!confirming) return;
    const timer = window.setTimeout(() => setSlow(true), SLOW_CONFIRMATION_MS);
    return () => window.clearTimeout(timer);
  }, [confirming]);

  async function pay(orderId: string, paymentStatus: string | null) {
    if (busyOrder) return;
    setBusyOrder(orderId);
    setActionError('');
    // A aba precisa abrir no próprio clique; depois da resposta da API o
    // navegador trataria como pop-up e bloquearia.
    let tab: Window | null = null;
    if (isMercadoPago) {
      tab = window.open('', '_blank') ?? null;
      if (tab) {
        tab.opener = null;
        tab.document.title = 'Abrindo o Mercado Pago...';
        tab.document.body.textContent = 'Abrindo o Mercado Pago...';
      }
    }
    try {
      // Confere o modo novamente antes de iniciar uma nova cobrança.
      const config = await paymentService.configuration();
      if (config.provider === 'MERCADO_PAGO') {
        const preference = await paymentService.preference(orderId);
        const url = new URL(preference.initPoint);
        if (url.protocol !== 'https:' || url.hostname !== 'www.mercadopago.com.br') {
          throw new Error('Não foi possível abrir o pagamento. Tente novamente.');
        }
        try { sessionStorage.setItem(storageKey, JSON.stringify(orderIds)); }
        catch { /* O pedido individual continua acessível pelo link de retorno. */ }
        if (tab && !tab.closed) {
          tab.location.replace(url.toString());
          setOpened((current) => ({ ...current, [orderId]: paymentStatus }));
        } else {
          // Aba bloqueada pelo navegador: segue na mesma página.
          window.location.assign(url.toString());
        }
      } else {
        tab?.close();
        await orderService.payOrder(orderId);
        await payments.refetch();
      }
    } catch (error) {
      tab?.close();
      setActionError(error instanceof Error ? error.message : 'Não foi possível iniciar o pagamento.');
    } finally {
      setBusyOrder(null);
    }
  }

  if (!orderIds.length) {
    return (
      <div className="mx-auto max-w-xl space-y-5 px-4 py-16 text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-[var(--color-primary-50)] text-[var(--color-primary-700)]">
          <Package className="size-8" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-bold">Pedido não identificado</h1>
        <p className="text-slate-600">Abra o pedido pelo seu histórico para continuar o pagamento.</p>
        <Button asChild><Link to="/tutor/pedidos">Ver meus pedidos</Link></Button>
      </div>
    );
  }

  const heading = allPaid ? 'Pagamento confirmado' : waitingOnly ? 'Estamos confirmando seu pagamento' : 'Pagamento do pedido';
  const intro = allPaid
    ? 'Tudo certo! A loja já pode preparar sua compra.'
    : waitingOnly
      ? 'Você não precisa fazer nada. Esta página se atualiza sozinha assim que a confirmação chegar.'
      : 'Falta só o pagamento para a loja começar a preparar sua compra.';

  return (
    <div className="min-h-full bg-slate-50">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:py-12">
        <header className="space-y-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8">
          <div className="flex items-start gap-4">
            <span
              className={cn(
                'flex size-12 shrink-0 items-center justify-center rounded-full',
                allPaid ? 'bg-emerald-50 text-emerald-700' : waitingOnly ? 'bg-sky-50 text-sky-700' : 'bg-[var(--color-primary-50)] text-[var(--color-primary-700)]',
              )}
            >
              {allPaid
                ? <CheckCircle2 className="size-6" aria-hidden="true" />
                : waitingOnly
                  ? <Loader2 className="size-6 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  : <CreditCard className="size-6" aria-hidden="true" />}
            </span>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{heading}</h1>
              <p className="mt-1 text-slate-600">{intro}</p>
            </div>
          </div>
          <Progress current={allPaid ? 3 : waitingOnly ? 2 : 1} />
        </header>

        {slow && confirming && (
          <div role="status" className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <Clock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>A confirmação está demorando mais que o normal. Se você já pagou, <strong>não pague de novo</strong>: pode sair desta página e acompanhar em Meus Pedidos.</p>
          </div>
        )}

        {(payments.isError || configuration.isError || actionError) && (
          <div role="alert" className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <p className="flex gap-2"><AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{actionError || 'Não foi possível consultar o pagamento. Confira seu histórico e tente novamente.'}</p>
            <Button variant="outline" onClick={() => { setActionError(''); void payments.refetch(); void configuration.refetch(); }}><RefreshCw className="mr-2 size-4" aria-hidden="true" />Tentar novamente</Button>
          </div>
        )}

        {payments.isPending && <HamsterLoader message="Consultando pagamento..." size="sm" />}

        {rows.length > 0 && (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-4">
              {rows.map(({ order, paymentStatus, stage }) => {
                const { label, icon: StageIcon, className } = STAGES[stage];
                const address = formatShippingAddress(order.shipping_address);
                const busy = busyOrder === order.id;
                return (
                  <section key={order.id} aria-label={`Pedido de ${order.provider?.business_name || 'Pet+ Shopping'}`} className="space-y-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-secondary-50)] text-[var(--color-secondary-700)]">
                          <Store className="size-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <h2 className="break-words font-bold text-slate-900">{order.provider?.business_name || 'Pet+ Shopping'}</h2>
                          <p className="text-xs text-slate-600" title={order.id}>Pedido #{order.id.slice(0, 8).toUpperCase()}</p>
                        </div>
                      </div>
                      <p className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold', className)}>
                        <StageIcon className={cn('size-3.5 shrink-0', stage === 'processing' && 'animate-spin motion-reduce:animate-none')} aria-hidden="true" />
                        <span role="status">{label}</span>
                      </p>
                    </div>

                    <OrderItems order={order} />

                    {address && (
                      <p className="flex gap-2 text-sm text-slate-600">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-slate-500" aria-hidden="true" />
                        <span><span className="font-medium text-slate-800">Entrega em </span>{address.join(', ')}</span>
                      </p>
                    )}

                    <div className="flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm text-slate-600">{stage === 'paid' ? 'Valor pago' : 'Valor deste pedido'}</p>
                        <p className="text-2xl font-bold text-slate-900 font-[family-name:var(--font-display)]">{formatBRL(order.total_price)}</p>
                      </div>
                      {(stage === 'awaiting' || stage === 'rejected') && (
                        <Button size="lg" disabled={!!busyOrder || !configuration.data || configuration.isError} onClick={() => void pay(order.id, paymentStatus)} className="h-12 w-full gap-2 rounded-xl sm:w-auto">
                          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : isMercadoPago ? <ExternalLink className="size-4" aria-hidden="true" /> : <CreditCard className="size-4" aria-hidden="true" />}
                          {busy ? 'Abrindo pagamento...' : isMercadoPago ? 'Pagar no Mercado Pago' : 'Confirmar pagamento simulado'}
                        </Button>
                      )}
                      {stage === 'opened' && (
                        <Button variant="outline" disabled={!!busyOrder} onClick={() => void pay(order.id, paymentStatus)} className="h-12 w-full gap-2 rounded-xl sm:w-auto">
                          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <ExternalLink className="size-4" aria-hidden="true" />}
                          Abrir o Mercado Pago de novo
                        </Button>
                      )}
                    </div>

                    {stage === 'opened' && (
                      <p className="rounded-xl bg-sky-50 p-4 text-sm text-sky-900">
                        Termine o pagamento na aba do Mercado Pago. Pode deixar esta página aberta: ela se atualiza sozinha. Se já pagou, não pague de novo.
                      </p>
                    )}
                  </section>
                );
              })}
            </div>

            <aside className="space-y-4 lg:sticky lg:top-24">
              <section className="space-y-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <h2 className="font-bold text-slate-900">{allPaid ? 'O que acontece agora' : 'Resumo'}</h2>
                {!allPaid && (
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm text-slate-600">{rows.length > 1 ? `Total dos ${rows.length} pedidos` : 'Total'}</span>
                    <span className="text-xl font-bold text-slate-900">{formatBRL(total)}</span>
                  </div>
                )}
                {rows.length > 1 && !allPaid && (
                  <p className="text-sm text-slate-600">Cada loja possui um pedido e um pagamento separado.</p>
                )}
                {allPaid && <p className="text-sm text-slate-600">Acompanhe a preparação e o envio em Meus Pedidos.</p>}
                {!allPaid && isMercadoPago && toPay.length > 0 && (
                  <ol className="space-y-3 border-t border-slate-100 pt-4 text-sm text-slate-700">
                    {['O Mercado Pago abre em uma nova aba.', 'Lá você escolhe como pagar, entre as opções que ele oferecer.', 'Depois de pagar, esta página mostra a confirmação.'].map((text, index) => (
                      <li key={text} className="flex gap-3">
                        <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-50)] text-xs font-bold text-[var(--color-primary-700)]">{index + 1}</span>
                        <span>{text}</span>
                      </li>
                    ))}
                  </ol>
                )}
                <div className="flex flex-col gap-2 border-t border-slate-100 pt-4">
                  {!allPaid && (
                    <Button variant="outline" onClick={() => void payments.refetch()} disabled={payments.isFetching} className="w-full">
                      <RefreshCw className={cn('mr-2 size-4', payments.isFetching && 'animate-spin')} aria-hidden="true" />Atualizar pagamento
                    </Button>
                  )}
                  <Button variant={allPaid ? 'default' : 'ghost'} asChild className="w-full"><Link to="/tutor/pedidos"><Package className="mr-2 size-4" aria-hidden="true" />Ver meus pedidos</Link></Button>
                  {allPaid && <Button variant="outline" asChild className="w-full"><Link to="/shopping">Continuar comprando</Link></Button>}
                </div>
              </section>

              {!allPaid && isMercadoPago && (
                <p className="flex gap-2 px-1 text-sm text-slate-600">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  Os dados do cartão são digitados só no Mercado Pago. O Pet+ não recebe nem guarda.
                </p>
              )}
              {configuration.data?.sandbox && !allPaid && (
                <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  <strong>Ambiente de teste.</strong> Use apenas a conta e os cartões de teste do Mercado Pago.
                </p>
              )}
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
