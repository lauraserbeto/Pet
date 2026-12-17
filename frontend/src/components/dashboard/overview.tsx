import type { ReactNode } from "react";
import { PawPrint } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CommerceMetrics } from "../../lib/services/commerceMetrics";
import { cn } from "../../lib/utils";

/** Peças comuns da Visão Geral do admin e dos parceiros. */

export const BLUE = "#3699d2";
export const GREEN = "#10b981";
export const ORANGE = "#f58b05";
export const GRAY = "#94a3b8";
export const RED = "#f43f5e";

export const STATUS: Partial<Record<string, { label: string; color: string }>> = {
  AGUARDANDO_PAGAMENTO: { label: "Aguardando pagamento", color: ORANGE },
  PENDENTE: { label: "Pendente", color: ORANGE },
  PAGO: { label: "Pago", color: BLUE },
  AGUARDANDO_CONFIRMACAO: { label: "Aguardando confirmação", color: BLUE },
  PREPARANDO: { label: "Preparando", color: BLUE },
  ENVIADO: { label: "Enviado", color: BLUE },
  CONFIRMADO: { label: "Confirmado", color: BLUE },
  CONCLUIDO: { label: "Concluído", color: GREEN },
  RECUSADO: { label: "Recusado", color: RED },
  CANCELADO: { label: "Cancelado", color: GRAY },
};

const PERIODS = [7, 30, 90];
export const AXIS_TICK = { fill: "#475569", fontSize: 12 };
export const TOOLTIP_STYLE = {
  borderRadius: "10px",
  border: "1px solid #e2e8f0",
  boxShadow: "0 8px 20px -8px rgb(15 23 42 / 0.25)",
  color: "#0f172a",
} as const;

/** "2026-07-24" → "24/07". Fatiar a string evita o deslocamento de fuso do `new Date`. */
export const formatDay = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
export const currency = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export type Row = { label: string; value: number; color: string };
export const statusRows = (values: Record<string, number>): Row[] =>
  Object.entries(values)
    .map(([key, value]) => ({ label: key, color: GRAY, ...STATUS[key], value }))
    .sort((a, b) => b.value - a.value);

/** Borda e sombra: branco sobre o fundo claro do painel some sem contorno. */
export const panel = "min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";
/** O mesmo para o indicador branco, ao lado dos coloridos. */
export const whiteStat =
  "border border-slate-200 bg-white text-[var(--color-secondary-950)] shadow-sm";
export const panelTitle = "text-xl font-extrabold text-[var(--color-secondary-900)]";

/** Faixa de abertura com a mensagem do dia, os atalhos e a ilustração. */
export function GreetingBand({
  title,
  text,
  image,
  children,
}: {
  title: ReactNode;
  text: string;
  image: string;
  children: ReactNode;
}) {
  return (
    <section className="relative grid items-end overflow-hidden rounded-3xl bg-[var(--color-secondary-900)] text-white sm:grid-cols-[1fr_auto]">
      <div
        aria-hidden="true"
        className="absolute -bottom-48 -right-10 aspect-square w-[440px] rounded-full bg-[var(--color-secondary-500)]"
      />
      <div className="relative self-center p-7 sm:p-9">
        <h1 className="break-words text-3xl font-black leading-tight sm:text-4xl">{title}</h1>
        <p className="mt-2 text-lg text-[var(--color-secondary-100)]">{text}</p>
        <div className="mt-5 flex flex-wrap gap-3">{children}</div>
      </div>
      <img
        src={image}
        alt=""
        className="relative mx-auto h-40 w-auto max-w-full object-contain sm:mr-10 sm:h-56 motion-safe:animate-in motion-safe:slide-in-from-bottom-8 motion-safe:duration-700"
      />
    </section>
  );
}

export function PeriodPicker({ days, onChange }: { days: number; onChange: (days: number) => void }) {
  return (
    <div
      role="group"
      aria-label="Período das métricas"
      className="flex rounded-xl border border-slate-200 bg-white p-1"
    >
      {PERIODS.map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={days === value}
          onClick={() => onChange(value)}
          className={cn(
            "min-h-9 rounded-lg px-3.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-secondary-600)]",
            days === value
              ? "bg-[var(--color-primary-500)] text-[var(--color-primary-950)]"
              : "text-slate-700 hover:bg-slate-100"
          )}
        >
          {value} dias
        </button>
      ))}
    </div>
  );
}

export function Stat({
  title,
  value,
  hint,
  className,
}: {
  title: string;
  value: number | string;
  hint?: string;
  className: string;
}) {
  return (
    <div className={cn("relative overflow-hidden rounded-2xl p-4 sm:p-5", className)}>
      <PawPrint
        aria-hidden="true"
        className="absolute bottom-3 right-3 hidden h-16 w-16 -rotate-12 fill-current opacity-15 sm:block"
      />
      <p className="relative text-sm font-semibold sm:text-[15px]">{title}</p>
      <p className={cn(
          "relative mt-1 font-[family-name:var(--font-display)] font-black leading-none",
          // Valores em reais são longos: um corpo menor evita quebrar a linha.
          typeof value === "number" ? "text-4xl sm:text-[44px]" : "pt-1 text-2xl sm:pt-2 sm:text-3xl"
        )}>
        {value}
      </p>
      {hint && <p className="relative mt-2 text-sm">{hint}</p>}
    </div>
  );
}

/** Vendas por dia. `details` mostra valores de apoio abaixo do gráfico. */
export function SalesPanel({
  revenue,
  details = [],
  action,
}: {
  revenue: CommerceMetrics["revenue"];
  details?: [label: string, value: string][];
  action?: ReactNode;
}) {
  return (
    <section className={panel}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className={panelTitle}>Vendas reconhecidas</h3>
        <p className="font-[family-name:var(--font-display)] text-2xl font-black text-[var(--color-secondary-900)]">
          {currency(revenue.orders_amount)}
        </p>
      </div>
      {revenue.paid_orders ? (
        <div
          className="mt-4 h-60"
          role="img"
          aria-label={`Vendas por dia, ${currency(revenue.orders_amount)} no período`}
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            <BarChart data={revenue.daily} margin={{ top: 6, right: 0, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey="date"
                tickFormatter={formatDay}
                minTickGap={30}
                axisLine={false}
                tickLine={false}
                tick={AXIS_TICK}
              />
              <YAxis width={44} axisLine={false} tickLine={false} tick={AXIS_TICK} />
              <Tooltip
                cursor={{ fill: "#f1f5f9" }}
                contentStyle={TOOLTIP_STYLE}
                labelFormatter={(value) => formatDay(String(value))}
                formatter={(value) => [currency(Number(value)), "Vendas"]}
              />
              <Bar dataKey="amount" fill={ORANGE} radius={[5, 5, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="mt-4 rounded-xl bg-slate-50 py-16 text-center text-sm text-slate-600">
          Nenhuma venda reconhecida no período.
        </p>
      )}
      {details.length > 0 && (
        <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 border-t border-slate-200 pt-4">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-slate-600">{label}</dt>
              <dd className="font-bold text-slate-900">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="mt-4 text-sm text-slate-600">
        Ambiente de testes: não é dinheiro recebido. Entram pedidos pagos, em preparação, enviados e
        concluídos, pela data de criação.
      </p>
      {action && <div className="mt-3">{action}</div>}
    </section>
  );
}

export function BarsPanel({
  title,
  total,
  rows,
  empty,
  action,
}: {
  title: string;
  total: number;
  rows: Row[];
  empty: string;
  action?: ReactNode;
}) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <section className={panel}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className={panelTitle}>{title}</h3>
        <span className="shrink-0 text-sm text-slate-600">{total} no total</span>
      </div>
      {rows.length === 0 ? (
        <p className="mt-4 rounded-xl bg-slate-50 py-10 text-center text-sm text-slate-600">
          {empty}
        </p>
      ) : (
        <dl className="mt-4 space-y-3.5">
          {rows.map((row) => (
            <div key={row.label} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1.5">
              <dt className="text-[15px] text-slate-700">{row.label}</dt>
              <dd className="font-bold text-slate-900">{row.value}</dd>
              <dd className="col-span-2 h-3 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                <span
                  className="block h-full rounded-full"
                  style={{ width: `${(row.value / max) * 100}%`, backgroundColor: row.color }}
                />
              </dd>
            </div>
          ))}
        </dl>
      )}
      {action && <div className="mt-4">{action}</div>}
    </section>
  );
}
