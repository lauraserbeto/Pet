import { useState } from "react";
import { Link } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarDays, PawPrint, RefreshCw } from "lucide-react";
import { AppointmentActions } from "../../components/AppointmentActions";
import { AppointmentPhoto } from "../../components/AppointmentPhoto";
import { ReviewComposer } from "../../components/reviews/ReviewComposer";
import { Button } from "../../components/ui/button";
import { HamsterLoader } from "../../components/ui/HamsterLoader";
import { SituationBanner } from "../../components/ui/situation-banner";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../../components/ui/tabs";
import { useAuth } from "../../contexts/AuthContext";
import { appointmentMoney } from "../../lib/appointmentBooking";
import {
  appointmentPeriod,
  isHotelService,
  paymentLabel,
  splitAppointments,
} from "../../lib/appointmentDisplay";
import { tutorSituation } from "../../lib/appointmentProgress";
import { useAppointments } from "../../lib/hooks/useAppointments";
import type { Appointment } from "../../lib/services/appointmentService";

function AppointmentCard({ item, onUpdated }: { item: Appointment; onUpdated: () => void }) {
  const { user } = useAuth();
  const client = useQueryClient();
  const name = item.service?.name || "Agendamento";
  return (
    <article
      aria-label={name}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <SituationBanner {...tutorSituation(item)} />
      <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center">
        <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center">
          <AppointmentPhoto appointment={item} />
          <div className="min-w-0 text-sm">
            <h3 className="line-clamp-2 break-words text-base font-bold text-slate-900">{name}</h3>
            <p className="break-words text-slate-700">
              {item.provider?.business_name || "Parceiro"}
            </p>
            <p className="mt-2 flex items-start gap-1.5 font-semibold text-slate-900">
              <CalendarDays className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {appointmentPeriod(item)}
            </p>
            {item.pet?.name && (
              <p className="mt-1 flex items-start gap-1.5 text-slate-600">
                <PawPrint className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {item.pet.name}
              </p>
            )}
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-3 border-t border-slate-100 pt-4 md:items-end md:border-0 md:pt-0">
          <div className="md:text-right">
            <p className="text-xl font-extrabold text-slate-900 font-[family-name:var(--font-display)]">
              {appointmentMoney(item.total_price)}
            </p>
            <p className="text-sm text-slate-600">{paymentLabel(item)}</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button asChild variant="soft">
              <Link
                to={`/tutor/agendamentos/${item.id}`}
                aria-label={`Ver detalhes de ${name}`}
                // O detalhe começa com a situação desta lista, não com uma cópia antiga.
                onClick={() => client.setQueryData(["appointments", user?.id, item.id], item)}
              >
                Ver detalhes
              </Link>
            </Button>
            <AppointmentActions appointment={item} onUpdated={onUpdated} payOnly />
          </div>
        </div>
      </div>
      {item.status === "CONCLUIDO" && (
        <div className="border-t border-slate-100 px-5 py-4">
          <ReviewComposer
            completed
            label={item.service?.name || "atendimento"}
            origin={{ provider_id: item.provider_id, appointment_id: item.id }}
          />
        </div>
      )}
    </article>
  );
}

export function TutorAppointments() {
  const [tab, setTab] = useState("all");
  const query = useAppointments();
  const items = (query.data || []).filter((item) => {
    if (tab === "all") return true;
    return tab === "hotels"
      ? isHotelService(item)
      : ["SITTING", "WALKING"].includes(item.service?.category || "");
  });
  const { open, past } = splitAppointments(items);
  const groups = [
    { title: "Em aberto", list: open },
    { title: "Histórico", list: past },
  ].filter((group) => group.list.length > 0);

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Meus Agendamentos</h1>
            <p className="mt-2 text-slate-600">
              Veja os próximos atendimentos e o que falta em cada um.
            </p>
          </div>
          <Button
            variant="outline"
            className="gap-2 self-start sm:self-auto"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Atualizar
          </Button>
        </header>
        <Tabs value={tab} onValueChange={setTab}>
          {/* Abas no padrão de ui/tabs, como nas telas do Admin (G13). */}
          <TabsList aria-label="Tipo de agendamento">
            {[
              ["all", "Todos"],
              ["hotels", "Hotéis"],
              ["sitters", "Pet Sitters"],
            ].map(([value, label]) => (
              <TabsTrigger value={value} key={value}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value={tab} className="pt-4">
            {query.isPending ? (
              <HamsterLoader message="Carregando agendamentos..." />
            ) : query.isError ? (
              <div
                role="alert"
                className="space-y-4 rounded-2xl border border-slate-200 bg-white p-8 text-center"
              >
                <p>Não foi possível atualizar seus agendamentos.</p>
                <Button onClick={() => void query.refetch()}>Tentar novamente</Button>
              </div>
            ) : groups.length === 0 ? (
              <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-[var(--color-primary-50)] text-[var(--color-primary-700)]">
                  <CalendarDays className="size-8" aria-hidden="true" />
                </span>
                <p className="text-slate-700">Nenhum agendamento encontrado nesta categoria.</p>
                <div className="flex flex-wrap justify-center gap-3">
                  {tab !== "sitters" && (
                    <Button asChild variant="soft">
                      <Link to="/hotels">Ver hotéis</Link>
                    </Button>
                  )}
                  {tab !== "hotels" && (
                    <Button asChild variant="soft">
                      <Link to="/walkers">Ver pet sitters</Link>
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                {groups.map((group) => (
                  <section key={group.title} aria-label={group.title} className="space-y-4">
                    <h2 className="text-lg font-bold text-slate-900">
                      {group.title} ({group.list.length})
                    </h2>
                    {group.list.map((item) => (
                      <AppointmentCard
                        key={item.id}
                        item={item}
                        onUpdated={() => void query.invalidate()}
                      />
                    ))}
                  </section>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
