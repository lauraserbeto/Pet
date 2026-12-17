import { CalendarDays, ShoppingBag, DollarSign } from "lucide-react";
import {
  AreaChart,
  Area,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CommerceMetrics } from "../../lib/services/commerceMetrics";
import { StatCard } from "./StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";

const currency = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const day = (value: string) => `${value.slice(8, 10)}/${value.slice(5, 7)}`;
const dateTime = (value: string) =>
  new Date(value).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    dateStyle: "short",
    timeStyle: "short",
  });
const labels: Record<string, string> = {
  AGUARDANDO_PAGAMENTO: "Aguardando pagamento",
  PAGO: "Pago",
  PREPARANDO: "Preparando",
  ENVIADO: "Enviado",
  CONCLUIDO: "Concluído",
  CANCELADO: "Cancelado",
  PENDENTE: "Pendente",
  AGUARDANDO_CONFIRMACAO: "Aguardando confirmação",
  CONFIRMADO: "Confirmado",
  RECUSADO: "Recusado",
};

// Mesma paleta dos selos de pedido e agendamento do Tutor (G13/G14).
const statusTone: Record<string, string> = {
  AGUARDANDO_PAGAMENTO: "bg-amber-50 text-amber-800 border-amber-200",
  PENDENTE: "bg-amber-50 text-amber-800 border-amber-200",
  PAGO: "bg-blue-50 text-blue-700 border-blue-200",
  AGUARDANDO_CONFIRMACAO: "bg-blue-50 text-blue-700 border-blue-200",
  PREPARANDO: "bg-purple-50 text-purple-700 border-purple-200",
  ENVIADO: "bg-indigo-50 text-indigo-700 border-indigo-200",
  CONFIRMADO: "bg-indigo-50 text-indigo-700 border-indigo-200",
  CONCLUIDO: "bg-emerald-50 text-emerald-700 border-emerald-200",
  RECUSADO: "bg-rose-50 text-rose-700 border-rose-200",
  CANCELADO: "bg-slate-100 text-slate-700 border-slate-200",
};

// Mesmas famílias de cor dos selos, em tom cheio para as barras.
const statusBar: Record<string, string> = {
  AGUARDANDO_PAGAMENTO: "bg-amber-500",
  PENDENTE: "bg-amber-500",
  PAGO: "bg-blue-500",
  AGUARDANDO_CONFIRMACAO: "bg-blue-500",
  PREPARANDO: "bg-purple-500",
  ENVIADO: "bg-indigo-500",
  CONFIRMADO: "bg-indigo-500",
  CONCLUIDO: "bg-emerald-500",
  RECUSADO: "bg-rose-500",
  CANCELADO: "bg-slate-400",
};
const AXIS_TICK = { fill: "#475569", fontSize: 12 };

function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusTone[status] || statusTone.CANCELADO}`}
    >
      {labels[status] || status}
    </span>
  );
}

export function CommerceMetricsPanel({
  data,
  role,
  financial = true,
}: {
  data: CommerceMetrics;
  role?: number;
  financial?: boolean;
}) {
  const showOrders = !role || role === 2;
  const showAppointments = !role || role === 3 || role === 4;
  const payments = data.appointment_payments;
  return (
    <section aria-label="Indicadores de pedidos e agendamentos" className="space-y-6 min-w-0">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {showOrders && (
          <>
            <StatCard title="Pedidos no período" value={data.orders.total} icon={ShoppingBag} />
            <StatCard
              title="Vendas reconhecidas"
              value={currency(data.revenue.orders_amount)}
              icon={DollarSign}
              hint={`${data.revenue.paid_orders} pedidos em estado pago ou posterior`}
            />
            <StatCard
              title="Ticket médio dos pedidos pagos"
              value={currency(data.revenue.average_order)}
              icon={ShoppingBag}
            />
          </>
        )}
        {showAppointments && (
          <>
            <StatCard
              title="Agendamentos no período"
              value={data.appointments.total}
              icon={CalendarDays}
            />
            <StatCard
              title="Pré-pagamentos simulados"
              value={currency(payments.gross_amount)}
              icon={DollarSign}
              hint={`${payments.paid_count} pagamentos pela data de aprovação`}
            />
            <StatCard
              title="Estornos simulados"
              value={currency(payments.refunded_amount)}
              icon={DollarSign}
              hint={`${payments.refunded_count} estornos pela data de devolução`}
            />
          </>
        )}
      </div>
      {financial && showOrders && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-bold text-slate-800">Vendas reconhecidas por dia de criação</CardTitle>
          </CardHeader>
          <CardContent>
            {data.revenue.paid_orders ? (
              <div
                className="h-72 min-w-0"
                role="img"
                aria-label="Gráfico de vendas reconhecidas por dia; os valores estão na tabela abaixo"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.revenue.daily}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="date" tickFormatter={day} minTickGap={35} axisLine={false} tickLine={false} tick={AXIS_TICK} />
                    <YAxis width={56} axisLine={false} tickLine={false} tick={AXIS_TICK} />
                    <Tooltip
                      labelFormatter={(value) => day(String(value))}
                      formatter={(value) => [currency(Number(value)), "Vendas"]}
                    />
                    {/* Laranja da marca no traço, tom claro no preenchimento. */}
                    <Area
                      type="monotone"
                      dataKey="amount"
                      stroke="var(--color-primary-500)"
                      strokeWidth={3}
                      fill="var(--color-primary-100)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState>Nenhuma venda reconhecida no período.</EmptyState>
            )}
            <details className="mt-4">
              <summary className="cursor-pointer font-semibold text-slate-800">Consultar valores diários</summary>
              <div className="mt-3 max-h-64 overflow-auto rounded-lg border border-slate-100">
                <Table>
                  <TableCaption className="sr-only">Vendas reconhecidas por dia em reais</TableCaption>
                  <TableHeader className="sticky top-0 bg-slate-50">
                    <TableRow>
                      <TableHead scope="col">Dia</TableHead>
                      <TableHead scope="col" className="text-right">Valor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.revenue.daily.map((row) => (
                      <TableRow key={row.date}>
                        <TableCell>{day(row.date)}</TableCell>
                        <TableCell className="text-right tabular-nums">{currency(row.amount)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </details>
            <p className="mt-3 text-xs text-slate-600">
              Do total, {currency(data.revenue.gateway_orders_amount)} possuem tentativa aprovada no
              Mercado Pago Sandbox. Não há repasse ou taxa de plataforma calculados aqui.
            </p>
          </CardContent>
        </Card>
      )}
      {/* Situação: barras com o rótulo e o total escritos, sem depender só da cor. */}
      <div className={`grid gap-6 ${showOrders && showAppointments ? "lg:grid-cols-3" : showAppointments ? "lg:grid-cols-2" : ""}`}>
        {showOrders && (
          <StatusCard title="Pedidos por estado" values={data.orders.by_status} />
        )}
        {showAppointments && (
          <StatusCard title="Agendamentos por estado" values={data.appointments.by_status} />
        )}
        {showAppointments && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-bold text-slate-800">Serviços dos agendamentos</CardTitle>
            </CardHeader>
            <CardContent>
              {data.service_mix.length ? (
                <ul className="space-y-2">
                  {data.service_mix.map((item) => (
                    <li key={item.id} className="flex justify-between gap-4">
                      <span className="min-w-0 break-words">{item.name}</span>
                      <span>{item.count}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState>Nenhum serviço contratado no período.</EmptyState>
              )}
              <p className="mt-3 text-xs text-slate-600">
                Inclui todos os estados, também recusas e cancelamentos.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
      {role && (
        <div className="grid gap-6">
          {showOrders && (
            <Recent
              title="Pedidos recentes"
              items={data.recent_orders.map((row) => ({
                ...row,
                // Mesmo formato do histórico do Tutor (#ABCD1234).
                name: `Pedido #${row.id.slice(0, 8).toUpperCase()}`,
              }))}
            />
          )}
          {showAppointments && (
            <Recent
              title="Agendamentos recentes"
              items={data.recent_appointments.map((row) => ({ ...row, name: row.service.name }))}
            />
          )}
        </div>
      )}
      <p className="text-sm text-slate-600">
        Período: {dateTime(data.range.since)} a {dateTime(data.range.until)} (São Paulo). Pedidos e
        agendamentos são contados pela data de criação.
      </p>
      {/* Aviso curto; a regra de contagem fica sob demanda (G14). */}
      <div className="rounded-xl border border-[var(--color-secondary-200)] bg-[var(--color-secondary-50)] p-4 text-sm text-slate-700 space-y-2">
        <p>
          Ambiente de testes: os valores não representam dinheiro recebido em produção ou saldo para
          saque.
        </p>
        <details className="space-y-2">
          <summary className="cursor-pointer font-semibold text-slate-900">
            Como os valores são contados
          </summary>
        {showOrders && (
          <p>
            Vendas reconhecidas incluem pedidos pagos, em preparação, enviados e concluídos, criados
            neste período. Cancelados e tentativas de pagamento não aprovadas ficam fora. A data de
            criação não é a data do recebimento. Pedidos sem registro do gateway mantêm a
            classificação pelo estado, inclusive legados.
          </p>
        )}
        {showAppointments && (
          <p>
            O saldo de eventos simulados no período é {currency(payments.net_amount)}:
            pré-pagamentos menos estornos. Um estorno de pagamento anterior ao período pode tornar
            esse valor negativo. Pagamentos presenciais não são registrados como recebidos.
          </p>
        )}
        </details>
      </div>
    </section>
  );
}
function EmptyState({ children }: { children: string }) {
  return (
    <p className="rounded-lg bg-slate-50 px-4 py-8 text-center text-sm text-slate-600">{children}</p>
  );
}

function StatusCard({ title, values }: { title: string; values: Record<string, number> }) {
  const entries = Object.entries(values).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((sum, [, count]) => sum + count, 0);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-bold text-slate-800">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {entries.length ? (
          <dl className="space-y-3">
            {entries.map(([status, count]) => (
              <div key={status} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1.5">
                <dt className="text-sm text-slate-700">{labels[status] || status}</dt>
                <dd className="text-sm font-bold text-slate-900">{count}</dd>
                <dd className="col-span-2 h-2 rounded-full bg-slate-100" aria-hidden="true">
                  <span
                    className={`block h-2 rounded-full ${statusBar[status] || statusBar.CANCELADO}`}
                    style={{ width: `${total ? (count / total) * 100 : 0}%` }}
                  />
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <EmptyState>Nenhum registro no período.</EmptyState>
        )}
      </CardContent>
    </Card>
  );
}

function Recent({
  title,
  items,
}: {
  title: string;
  items: {
    id: string;
    name: string;
    status: string;
    total_price: number;
    created_at: string;
    start_time?: string;
  }[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-bold text-slate-800">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="mb-3 text-sm text-slate-600">
          Até dez registros, ordenados pela criação. Os totais acima consideram todo o período.
        </p>
        {items.length ? (
          <ul className="divide-y divide-slate-200">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="break-words font-semibold">{item.name}</p>
                  <p>{dateTime(item.created_at)}</p>
                  {item.start_time && <p>Atendimento em {dateTime(item.start_time)}</p>}
                </div>
                <div className="flex flex-col items-end gap-1 text-right">
                  <StatusPill status={item.status} />
                  <p className="font-semibold">{currency(item.total_price)}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p>Nenhum registro no período.</p>
        )}
      </CardContent>
    </Card>
  );
}
