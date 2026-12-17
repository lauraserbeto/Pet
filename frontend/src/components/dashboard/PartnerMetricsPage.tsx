import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import { useProviderMetrics } from "../../lib/hooks/useProviderMetrics";
import { HamsterLoader } from "../ui/HamsterLoader";
import { Button } from "../ui/button";
import { PageHeader } from "./PageHeader";
import { CommerceMetricsPanel } from "./CommerceMetricsPanel";
import { PartnerOverview } from "./PartnerOverview";
import { PeriodPicker } from "./overview";

export function PartnerMetricsPage({ financial = false }: { financial?: boolean }) {
  const { user } = useAuth();
  const [days, setDays] = useState(30);
  const query = useProviderMetrics(days);
  if (!user || ![2, 3, 4].includes(user.role_id))
    return <p role="alert">Área exclusiva de parceiros.</p>;
  const controls = (
    <PageHeader
      title={financial ? "Financeiro" : "Visão Geral"}
      level={financial ? 1 : 2}
      description={
        <>
          {financial && <span>{query.data?.provider.business_name || "Seu negócio"}</span>}
          {query.data?.generated_at && (
            <span role="status">
              {financial ? " · atualizado às " : "Atualizado às "}
              {new Date(query.data.generated_at).toLocaleTimeString("pt-BR", {
                timeZone: "America/Sao_Paulo",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          )}
        </>
      }
      actions={
        <>
          {financial && (
            <Button asChild variant="outline">
              <Link to="/dashboard">Voltar à visão geral</Link>
            </Button>
          )}
          <Button variant="outline" disabled={query.isFetching} onClick={() => void query.refetch()}>
            Atualizar métricas
          </Button>
          <PeriodPicker days={days} onChange={setDays} />
        </>
      }
    />
  );

  if (query.isPending || query.isError || !query.data) {
    return (
      <div className="min-w-0 space-y-6 pb-8">
        {controls}
        {query.isPending ? (
          <HamsterLoader size="sm" message="Carregando métricas..." />
        ) : (
          <div role="alert" className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-semibold">Não foi possível carregar as métricas</h2>
            <p>{query.error?.message || "Confira sua conexão e tente novamente."}</p>
            <Button onClick={() => void query.refetch()}>Tentar novamente</Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-6 pb-8">
      {financial ? (
        <>
          {controls}
          <CommerceMetricsPanel data={query.data.commerce} role={user.role_id} financial />
        </>
      ) : (
        <PartnerOverview metrics={query.data} role={user.role_id} controls={controls} />
      )}
    </div>
  );
}
