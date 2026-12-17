import type { ReactNode } from "react";
import { Link } from "react-router";
import { Button } from "../ui/button";
import type { CommerceMetrics, ProviderMetrics } from "../../lib/services/commerceMetrics";
import {
  BarsPanel,
  GreetingBand,
  ORANGE,
  SalesPanel,
  STATUS,
  Stat,
  currency,
  panel,
  panelTitle,
  statusRows,
} from "./overview";
import storeImg from "../../assets/imgs/sobre/compras.webp";
import hotelImg from "../../assets/imgs/sobre/pug.webp";
import sitterImg from "../../assets/imgs/sobre/passeio.webp";

/**
 * Visão Geral do parceiro: saudação, indicadores, o que chegou e a situação.
 * Lojista vê pedidos e vendas; hotel e pet sitter veem agendamentos.
 */
const STORE = 2;
const RECENT_SIZE = 5;

const dateTime = (value: string) =>
  new Date(value).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export function PartnerOverview({
  metrics,
  role,
  controls,
}: {
  metrics: ProviderMetrics;
  role: number;
  /** Período e atualização, vindos da página. */
  controls: ReactNode;
}) {
  const data = metrics.commerce;
  const isStore = role === STORE;

  return (
    <div className="space-y-5">
      <GreetingBand
        title={
          <>
            Olá, <span>{metrics.provider.business_name}</span>!
          </>
        }
        text={isStore ? storeMessage(data) : serviceMessage(data)}
        image={isStore ? storeImg : role === 3 ? hotelImg : sitterImg}
      >
        <Button asChild className="h-11 px-5 text-base font-extrabold">
          <Link to={isStore ? "/dashboard/orders" : "/dashboard/schedule"}>
            {isStore ? "Ver pedidos" : "Abrir agenda"}
          </Link>
        </Button>
        <Button
          asChild
          className="h-11 border-2 border-white bg-transparent px-5 text-base font-extrabold text-white hover:bg-white/15"
        >
          <Link to={isStore ? "/dashboard/products" : "/dashboard/servicos"}>
            {isStore ? "Meus produtos" : "Meus serviços"}
          </Link>
        </Button>
      </GreetingBand>

      {controls}

      {isStore ? <StoreBody data={data} /> : <ServicesBody data={data} />}
    </div>
  );
}

function storeMessage(data: CommerceMetrics) {
  const paid = data.orders.by_status.PAGO ?? 0;
  if (paid > 0) {
    return `${plural(paid, "pedido pago", "pedidos pagos")} nos últimos ${data.range.days} dias.`;
  }
  return data.orders.total > 0
    ? `${plural(data.orders.total, "pedido", "pedidos")} nos últimos ${data.range.days} dias.`
    : `Nenhum pedido nos últimos ${data.range.days} dias.`;
}

function serviceMessage(data: CommerceMetrics) {
  const { by_status: status, total } = data.appointments;
  const open = (status.PENDENTE ?? 0) + (status.AGUARDANDO_CONFIRMACAO ?? 0);
  if (open > 0) {
    return `${plural(open, "solicitação ainda não confirmada", "solicitações ainda não confirmadas")}.`;
  }
  return total > 0
    ? `${plural(total, "agendamento", "agendamentos")} nos últimos ${data.range.days} dias.`
    : `Nenhum agendamento nos últimos ${data.range.days} dias.`;
}

const statGrid = "grid grid-cols-2 gap-4 xl:grid-cols-4";
const tones = [
  "bg-[var(--color-primary-500)] text-[var(--color-secondary-950)]",
  "bg-[var(--color-secondary-900)] text-white",
  "bg-[var(--color-secondary-200)] text-[var(--color-secondary-950)]",
  "bg-white text-[var(--color-secondary-950)]",
];

function StoreBody({ data }: { data: CommerceMetrics }) {
  const { orders, revenue } = data;
  return (
    <section aria-label="Indicadores de pedidos e agendamentos" className="space-y-5">
      <div className={statGrid}>
        <Stat title="Pedidos no período" value={orders.total} className={tones[0]} />
        <Stat
          title="Vendas no período"
          value={currency(revenue.orders_amount)}
          className={tones[1]}
        />
        <Stat
          title="Ticket médio"
          value={currency(revenue.average_order)}
          hint="Por pedido pago"
          className={tones[2]}
        />
        <Stat
          title="Pedidos concluídos"
          value={orders.by_status.CONCLUIDO ?? 0}
          className={tones[3]}
        />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.9fr_1fr]">
        <SalesPanel revenue={revenue} action={<FinanceLink />} />
        <BarsPanel
          title="Situação dos pedidos"
          total={orders.total}
          rows={statusRows(orders.by_status)}
          empty="Nenhum registro no período."
        />
      </div>
      <Recent
        title="Pedidos recentes"
        to="/dashboard/orders"
        items={data.recent_orders.map((row) => ({
          ...row,
          name: `Pedido #${row.id.slice(0, 8).toUpperCase()}`,
          detail: dateTime(row.created_at),
        }))}
      />
    </section>
  );
}

function ServicesBody({ data }: { data: CommerceMetrics }) {
  const { appointments, appointment_payments: payments } = data;
  return (
    <section aria-label="Indicadores de pedidos e agendamentos" className="space-y-5">
      <div className={statGrid}>
        <Stat title="Agendamentos no período" value={appointments.total} className={tones[0]} />
        <Stat
          title="Confirmados"
          value={appointments.by_status.CONFIRMADO ?? 0}
          className={tones[1]}
        />
        <Stat
          title="Concluídos"
          value={appointments.by_status.CONCLUIDO ?? 0}
          className={tones[2]}
        />
        <Stat
          title="Pré-pagamentos"
          value={currency(payments.gross_amount)}
          hint="Valor simulado"
          className={tones[3]}
        />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.9fr_1fr]">
        <Recent
          title="Agendamentos recentes"
          to="/dashboard/schedule"
          items={data.recent_appointments.map((row) => ({
            ...row,
            name: row.service.name,
            detail: `Atendimento em ${dateTime(row.start_time)}`,
          }))}
        />
        <BarsPanel
          title="Situação"
          total={appointments.total}
          rows={statusRows(appointments.by_status)}
          empty="Nenhum registro no período."
        />
      </div>
      <BarsPanel
        title="Serviços mais procurados"
        total={appointments.total}
        rows={[...data.service_mix]
          .sort((a, b) => b.count - a.count)
          .slice(0, 5)
          .map((item) => ({ label: item.name, value: item.count, color: ORANGE }))}
        empty="Nenhum serviço contratado no período."
        action={<FinanceLink />}
      />
    </section>
  );
}

function FinanceLink() {
  return (
    <Link
      to="/dashboard/financeiro"
      className="text-sm font-bold text-[var(--color-secondary-700)] underline underline-offset-4"
    >
      Ver financeiro
    </Link>
  );
}

function Recent({
  title,
  to,
  items,
}: {
  title: string;
  to: string;
  items: { id: string; name: string; detail: string; status: string; total_price: number }[];
}) {
  return (
    <section className={panel}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className={panelTitle}>{title}</h3>
        {items.length > 0 && (
          <Link
            to={to}
            className="shrink-0 text-sm font-bold text-[var(--color-secondary-700)] underline underline-offset-4"
          >
            Ver todos
          </Link>
        )}
      </div>
      {items.length === 0 ? (
        <p className="mt-4 rounded-xl bg-slate-50 py-14 text-center text-sm text-slate-600">
          Nenhum registro no período.
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-slate-200">
          {items.slice(0, RECENT_SIZE).map((item) => {
            const status = STATUS[item.status];
            return (
              <li key={item.id} className="flex flex-wrap items-center gap-x-5 gap-y-1 py-3.5">
                <div className="min-w-44 flex-1">
                  <p className="break-words font-semibold text-slate-900">{item.name}</p>
                  <p className="text-sm text-slate-600">{item.detail}</p>
                </div>
                <p className="flex items-center gap-2 text-sm text-slate-700">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: status?.color ?? "#94a3b8" }}
                  />
                  {status?.label ?? item.status}
                </p>
                <p className="w-full font-bold text-slate-900 sm:w-auto sm:min-w-24 sm:text-right">
                  {currency(item.total_price)}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
