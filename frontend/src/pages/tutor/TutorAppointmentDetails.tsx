import { Link, useParams } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, CreditCard, MapPin, PawPrint, Phone } from "lucide-react";
import { AppointmentActions } from "../../components/AppointmentActions";
import { AppointmentPhoto } from "../../components/AppointmentPhoto";
import { AppointmentSituation } from "../../components/AppointmentSituation";
import { ReviewComposer } from "../../components/reviews/ReviewComposer";
import { BackLink } from "../../components/ui/back-link";
import { Button } from "../../components/ui/button";
import { HamsterLoader } from "../../components/ui/HamsterLoader";
import { InfoCard, InfoRows } from "../../components/ui/info-card";
import { useAuth } from "../../contexts/AuthContext";
import { appointmentDate, appointmentMoney } from "../../lib/appointmentBooking";
import { isHotelService, paymentLabel } from "../../lib/appointmentDisplay";
import { tutorActions } from "../../lib/appointmentProgress";
import { ApiError } from "../../lib/httpClient";
import { appointmentService, type Appointment } from "../../lib/services/appointmentService";

export function TutorAppointmentDetails() {
  const { appointmentId = "" } = useParams();
  const { user, token } = useAuth();
  const client = useQueryClient();
  const key = ["appointments", user?.id, appointmentId];
  const query = useQuery({
    queryKey: key,
    queryFn: () => appointmentService.get(appointmentId),
    enabled: !!token && user?.role_id === 5 && !!appointmentId,
    // Ao abrir, sempre confere: a situação pode ter mudado do outro lado.
    refetchOnMount: "always",
    refetchInterval: 15000,
  });
  const missing = query.error instanceof ApiError && [400, 403, 404].includes(query.error.status);

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-5">
        <BackLink to="/tutor/agendamentos">Voltar para Meus Agendamentos</BackLink>
        {query.data ? (
          <Details item={query.data} onUpdated={(value) => client.setQueryData(key, value)} />
        ) : query.isError ? (
          <div
            role="alert"
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-8 text-center"
          >
            <h1 className="text-xl font-bold text-slate-900">
              {missing ? "Agendamento não encontrado" : "Não foi possível carregar o agendamento"}
            </h1>
            <p className="text-slate-600">
              {missing
                ? "Confira a lista de agendamentos da sua conta."
                : "Verifique sua conexão e tente novamente."}
            </p>
            {!missing && (
              <Button disabled={query.isFetching} onClick={() => void query.refetch()}>
                Tentar novamente
              </Button>
            )}
          </div>
        ) : (
          <HamsterLoader message="Carregando agendamento..." />
        )}
      </div>
    </div>
  );
}

function Details({
  item,
  onUpdated,
}: {
  item: Appointment;
  onUpdated: (value: Appointment) => void;
}) {
  const hotel = isHotelService(item);
  const { canPay, canCancel } = tutorActions(item);
  const { provider, payment } = item;
  const city = [provider?.city, provider?.state].filter(Boolean).join("/");
  const place = [provider?.address_line, city].filter(Boolean).join(", ");
  const paymentRows: [string, string][] = [
    [
      "Forma",
      item.payment_policy === "PRE_PAGO" ? "Antecipado, pelo Pet+" : "Presencial, com o parceiro",
    ],
  ];
  if (item.payment_policy === "PRE_PAGO" || payment) paymentRows.push(["Situação", paymentLabel(item)]);
  if (payment?.paid_at) paymentRows.push(["Pago em", appointmentDate(payment.paid_at)]);
  if (payment?.refunded_at) paymentRows.push(["Estornado em", appointmentDate(payment.refunded_at)]);

  return (
    <>
      <header>
        <h1 className="break-words text-2xl font-bold text-slate-900 sm:text-3xl">
          {item.service?.name || "Agendamento"}
        </h1>
        {item.created_at && (
          <p className="mt-1 text-slate-600">Solicitado em {appointmentDate(item.created_at)}</p>
        )}
      </header>

      <AppointmentSituation appointment={item}>
        {/* Segue montado sem ações: um diálogo aberto não some se a situação mudar. */}
        <div
          className={canPay || canCancel ? "border-t border-slate-100 px-5 py-4 sm:px-6" : "hidden"}
        >
          <AppointmentActions appointment={item} onUpdated={onUpdated} />
        </div>
      </AppointmentSituation>

      <div className="grid gap-5 md:grid-cols-2">
        <InfoCard icon={CalendarDays} title="Data e horário">
          <InfoRows
            rows={[
              [hotel ? "Entrada" : "Início", appointmentDate(item.start_time)],
              [hotel ? "Saída" : "Fim", appointmentDate(item.end_time)],
            ]}
          />
        </InfoCard>
        <InfoCard icon={CreditCard} title="Pagamento" tone="orange">
          <InfoRows rows={paymentRows} />
        </InfoCard>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b border-slate-100 px-5 py-4 text-lg font-bold text-slate-900">
          Quem vai atender
        </h2>
        <div className="flex flex-col gap-4 p-5 sm:flex-row">
          <AppointmentPhoto appointment={item} />
          <div className="min-w-0 space-y-1.5 text-sm text-slate-700">
            <Link
              to={`/${hotel ? "hotels" : "walkers"}/${item.provider_id}`}
              className="break-words text-base font-semibold text-slate-900 hover:underline"
            >
              {provider?.business_name || "Parceiro"}
            </Link>
            {hotel && place && (
              <p className="flex items-start gap-1.5">
                <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {place}
              </p>
            )}
            {provider?.phone && (
              <p className="flex items-start gap-1.5">
                <Phone className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {provider.phone}
              </p>
            )}
            {!hotel &&
              !provider?.phone &&
              ["PENDENTE", "AGUARDANDO_CONFIRMACAO"].includes(item.status) && (
                <p>O telefone aparece aqui depois que o pet sitter confirmar.</p>
              )}
            {item.pet?.name && (
              <p className="flex items-start gap-1.5">
                <PawPrint className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Pet: {item.pet.name}
              </p>
            )}
          </div>
        </div>
        {item.notes && (
          <div className="border-t border-slate-100 px-5 py-4 text-sm">
            <h3 className="font-semibold text-slate-900">Suas observações</h3>
            <p className="mt-1 whitespace-pre-line break-words text-slate-700">{item.notes}</p>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-primary-200)] bg-[var(--color-primary-50)] px-5 py-4">
          <p className="font-semibold text-slate-800">Total do atendimento</p>
          <p className="text-2xl font-extrabold text-slate-900 font-[family-name:var(--font-display)]">
            {appointmentMoney(item.total_price)}
          </p>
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
      </section>
    </>
  );
}
