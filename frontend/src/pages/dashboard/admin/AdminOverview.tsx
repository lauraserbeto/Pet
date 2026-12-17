import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { useAuth } from "../../../contexts/AuthContext";
import { useAdminMetrics } from "../../../lib/hooks/useAdminMetrics";
import { adminService, type AdminMetrics } from "../../../lib/services/adminService";
import { PROVIDER_STATUS } from "../../../lib/constants/providerStatus";
import { cn } from "../../../lib/utils";
import { Button } from "../../../components/ui/button";
import { HamsterLoader } from "../../../components/ui/HamsterLoader";
import { Card, CardContent } from "../../../components/ui/card";
import {
  BarsPanel,
  GRAY,
  GreetingBand,
  ORANGE,
  PeriodPicker,
  SalesPanel,
  Stat,
  TOOLTIP_STYLE,
  currency,
  formatDay,
  panel,
  panelTitle,
  statusRows,
} from "../../../components/dashboard/overview";
import duplaImg from "../../../assets/imgs/sobre/dupla.webp";

/**
 * Visão Geral da plataforma (admin).
 *
 * Ordem: saudação com a pendência do dia, indicadores, fila de análise ao lado
 * do crescimento, vendas ao lado dos perfis e, por fim, as situações.
 */

const ROLES: Partial<Record<string, { label: string; color: string }>> = {
  tutor: { label: "Tutores", color: "#f58b05" },
  lojista: { label: "Lojistas", color: "#57b7e3" },
  pet_sitter: { label: "Pet Sitters", color: "#c4e9f2" },
  hotel: { label: "Hotéis", color: "#34d399" },
  admin: { label: "Admin", color: "#94a3b8" },
};

const PARTNER_TYPES: Record<number, { label: string; tone: string }> = {
  2: { label: "Lojista", tone: "bg-[var(--color-secondary-200)]" },
  3: { label: "Hotel", tone: "bg-[var(--color-primary-200)]" },
  4: { label: "Pet Sitter", tone: "bg-emerald-100" },
};

const QUEUE_SIZE = 3;
export function AdminOverview() {
  const { user } = useAuth();
  const isAdmin = user?.role_id === 1;
  const [days, setDays] = useState(30);
  const { data, isLoading, isError, error, refetch, isFetching } = useAdminMetrics(isAdmin, days);

  if (!isAdmin) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center space-y-4 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-500">
          <AlertTriangle size={32} />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Acesso Negado</h2>
        <p className="max-w-md text-slate-500">
          Apenas administradores do sistema podem ver as métricas da plataforma.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <HamsterLoader size="sm" message="Carregando métricas..." />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <AlertTriangle className="mb-4 h-12 w-12 text-amber-400" />
          <h3 className="mb-1 text-lg font-bold text-slate-900">
            Não foi possível carregar as métricas
          </h3>
          <p className="text-slate-500">
            {error instanceof Error ? error.message : "Tente novamente em alguns instantes."}
          </p>
          <Button className="mt-4" onClick={() => void refetch()}>
            Tentar novamente
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Todo Pet Sitter candidato também é um parceiro em análise: somar as duas
  // filas contava a mesma pessoa duas vezes.
  const pending = data.moderation.partners_pending;

  return (
    <div className="space-y-5 pb-8">
      <GreetingBand
        title={`Olá, ${user?.full_name?.split(" ")[0] ?? "admin"}!`}
        text={
          pending === 0
            ? "Nenhum cadastro esperando análise."
            : pending === 1
              ? "1 cadastro espera sua análise."
              : `${pending} cadastros esperam sua análise.`
        }
        image={duplaImg}
      >
        <Button asChild className="h-11 px-5 text-base font-extrabold">
          <Link to="/dashboard/aprovacoes">{pending > 0 ? "Analisar agora" : "Ver parceiros"}</Link>
        </Button>
        <Button
          asChild
          className="h-11 border-2 border-white bg-transparent px-5 text-base font-extrabold text-white hover:bg-white/15"
        >
          <Link to="/dashboard/usuarios">Ver usuários</Link>
        </Button>
      </GreetingBand>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <h2 className="text-2xl font-black text-[var(--color-secondary-900)]">
          Visão Geral da Plataforma
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
            Atualizar métricas
          </Button>
          <PeriodPicker days={days} onChange={setDays} />
        </div>
      </div>

      <section
        aria-label="Indicadores da plataforma"
        className="grid grid-cols-2 gap-4 xl:grid-cols-4"
      >
        <Stat
          title="Usuários cadastrados"
          value={data.users.total}
          hint={`${data.users.new_in_range} novos no período`}
          className="bg-[var(--color-primary-500)] text-[var(--color-secondary-950)]"
        />
        <Stat
          title="Parceiros aprovados"
          value={data.partners.aprovados}
          hint={`de ${data.partners.total} cadastros`}
          className="bg-[var(--color-secondary-900)] text-white"
        />
        <Stat
          title="Produtos ativos"
          value={data.catalog.products_active}
          hint={
            data.catalog.out_of_stock > 0
              ? `${data.catalog.out_of_stock} sem estoque`
              : "Todos com estoque"
          }
          className="bg-[var(--color-secondary-200)] text-[var(--color-secondary-950)]"
        />
        <Stat
          title="Pets cadastrados"
          value={data.engagement.pets}
          hint={`${data.engagement.active_carts} ${data.engagement.active_carts === 1 ? "carrinho" : "carrinhos"} com itens`}
          className="bg-white text-[var(--color-secondary-950)]"
        />
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.9fr_1fr]">
        <Queue pending={pending} />
        <Growth data={data} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.9fr_1fr]">
        <SalesPanel
          revenue={data.commerce.revenue}
          details={[
            ["Ticket médio", currency(data.commerce.revenue.average_order)],
            [
              "Pré-pagamentos simulados",
              currency(data.commerce.appointment_payments.gross_amount),
            ],
            ["Estornos simulados", currency(data.commerce.appointment_payments.refunded_amount)],
          ]}
        />
        <People data={data} />
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <BarsPanel
          title="Situação dos pedidos"
          total={data.commerce.orders.total}
          rows={statusRows(data.commerce.orders.by_status)}
          empty="Nenhum pedido no período."
        />
        <BarsPanel
          title="Agendamentos"
          total={data.commerce.appointments.total}
          rows={statusRows(data.commerce.appointments.by_status)}
          empty="Nenhum agendamento no período."
        />
        <BarsPanel
          title="Produtos por categoria"
          total={data.catalog.products_total}
          rows={Object.entries(data.catalog.by_category)
            .map(([label, value]) => ({ label, value, color: ORANGE }))
            .sort((a, b) => b.value - a.value)}
          empty="Nenhum produto cadastrado ainda."
        />
      </div>
    </div>
  );
}

function Queue({ pending }: { pending: number }) {
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ["admin", "partners", user?.id],
    queryFn: () => adminService.listPartners(),
    enabled: pending > 0,
    staleTime: 0,
  });
  const waiting = (Array.isArray(query.data) ? query.data : []).filter(
    (item) =>
      item.status === PROVIDER_STATUS.PENDING || item.status === PROVIDER_STATUS.IN_REVIEW
  );

  return (
    <section className={panel}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className={panelTitle}>Para resolver agora</h3>
        {waiting.length > QUEUE_SIZE && (
          <Link
            to="/dashboard/aprovacoes"
            className="text-sm font-bold text-[var(--color-secondary-700)] underline underline-offset-4"
          >
            Ver os {waiting.length}
          </Link>
        )}
      </div>
      {pending === 0 ? (
        <div className="flex min-h-44 flex-col items-center justify-center text-center">
          <CheckCircle2 className="h-11 w-11 text-emerald-500" aria-hidden="true" />
          <p className="mt-3 font-bold text-[var(--color-secondary-900)]">Tudo em dia</p>
          <p className="text-sm text-slate-600">Novos cadastros de parceiros aparecem aqui.</p>
        </div>
      ) : query.isPending ? (
        <p className="py-12 text-center text-sm text-slate-600">Carregando cadastros...</p>
      ) : query.isError ? (
        <p className="py-12 text-center text-sm text-slate-600">
          Não foi possível listar os cadastros aqui. Abra Aprovações para ver a fila.
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-slate-200">
          {waiting.slice(0, QUEUE_SIZE).map((item) => {
            const type = PARTNER_TYPES[item.role_id ?? 0] ?? { label: "Parceiro", tone: "bg-slate-100" };
            const isSitter = item.role_id === 4;
            return (
              <li key={item.id} className="flex items-center gap-3.5 py-3.5">
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid h-11 w-11 shrink-0 place-items-center rounded-xl font-[family-name:var(--font-display)] text-lg font-black text-[var(--color-secondary-950)]",
                    type.tone
                  )}
                >
                  {(item.business_name || item.full_name || "?").charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900">
                    {item.business_name || item.full_name}
                  </p>
                  <p className="text-sm text-slate-600">
                    {type.label}
                    {item.status === PROVIDER_STATUS.IN_REVIEW && ", reenviado após correção"}
                  </p>
                </div>
                <Button asChild className="font-extrabold">
                  <Link
                    to={isSitter ? "/dashboard/avaliacoes-sitters" : "/dashboard/aprovacoes"}
                    aria-label={`Analisar ${item.business_name || item.full_name}`}
                  >
                    Analisar
                  </Link>
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** Soma acumulada dos cadastros: mostra o ritmo mesmo com poucos por dia. */
function Growth({ data }: { data: AdminMetrics }) {
  const points = useMemo(() => {
    let sum = 0;
    return data.growth.map((item) => {
      sum += item.count;
      return { label: formatDay(item.date), total: sum };
    });
  }, [data.growth]);

  return (
    <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl bg-[var(--color-primary-500)] text-[var(--color-secondary-950)]">
      <div className="p-5 pb-0 sm:p-6 sm:pb-0">
        <h3 className="font-[family-name:var(--font-body)] text-base font-semibold">
          Novos cadastros em {data.range_days} dias
        </h3>
        <p className="font-[family-name:var(--font-display)] text-6xl font-black leading-none">
          {data.users.new_in_range}
        </p>
      </div>
      <div
        className="mt-auto h-36 pt-4"
        role="img"
        aria-label={`Total acumulado de novos cadastros no período, chegando a ${data.users.new_in_range}`}
      >
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <AreaChart data={points} margin={{ top: 6, right: 0, left: 0, bottom: 0 }}>
            <XAxis dataKey="label" hide />
            <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(value) => [value, "Acumulado"]} />
            <Area
              type="monotone"
              dataKey="total"
              stroke="var(--color-secondary-900)"
              strokeWidth={4}
              fill="#ffffff"
              fillOpacity={0.35}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function People({ data }: { data: AdminMetrics }) {
  const rows = Object.entries(data.users.by_role)
    .map(([key, value]) => ({ label: key, color: GRAY, ...ROLES[key], value }))
    .sort((a, b) => b.value - a.value);
  return (
    <section className="flex min-w-0 flex-col rounded-2xl bg-[var(--color-secondary-900)] p-5 text-white sm:p-6">
      <h3 className="text-xl font-extrabold">Quem usa o Pet+</h3>
      <div className="mt-5 flex h-9 gap-1" aria-hidden="true">
        {rows
          .filter((row) => row.value > 0)
          .map((row) => (
            <span
              key={row.label}
              className="min-w-1.5 rounded-md"
              style={{ flexGrow: row.value, flexBasis: 0, backgroundColor: row.color }}
            />
          ))}
      </div>
      <ul className="mt-5 flex flex-1 flex-col justify-between gap-3.5 divide-y divide-white/15">
        {rows.map((row) => (
          <li key={row.label} className="flex flex-1 items-center justify-between pt-3.5 first:pt-0">
            <span className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded"
                style={{ backgroundColor: row.color }}
              />
              {row.label}
            </span>
            <span className="font-[family-name:var(--font-display)] text-lg font-black">
              {row.value}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
