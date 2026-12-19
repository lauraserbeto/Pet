import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { operatingHoursError } from "../lib/operatingHours";
import { providerService } from "../lib/services/providerService";
import { petService, type Pet } from "../lib/services/petService";
import { petKind } from "../lib/petDisplay";
import { appointmentService } from "../lib/services/appointmentService";
import type { Service } from "../lib/services/serviceService";
import { appointmentDate, appointmentMoney, bookingPreview } from "../lib/appointmentBooking";
import { defaultPeriod, fitEnd } from "../lib/bookingPeriod";
import {
  EMPTY_DRAFT,
  bookingDraftKey,
  mergeChoice,
  readChoice,
  readDraft,
} from "../lib/bookingDraft";
import { ApiError } from "../lib/httpClient";
import { BackLink } from "../components/ui/back-link";
import { Button } from "../components/ui/button";
import { FormField } from "../components/ui/form-field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { BookingPeriodFields } from "../components/BookingPeriodFields";
import { PetFormDialog } from "../components/tutor/PetFormDialog";
import { HamsterLoader } from "../components/ui/HamsterLoader";
import { AppointmentSituation } from "../components/AppointmentSituation";
import { AppointmentSummary } from "../components/AppointmentSummary";

export function BookingPage() {
  const { providerId } = useParams();
  const { user } = useAuth();
  if (!providerId || !user) return null;
  return <BookingForm key={`${user.id}:${providerId}`} providerId={providerId} userId={user.id} />;
}

function BookingForm({ providerId, userId }: { providerId: string; userId: string }) {
  const key = bookingDraftKey(userId, providerId);
  // Serviço e período escolhidos na página do parceiro chegam pela URL, uma vez só.
  const [searchParams, setSearchParams] = useSearchParams();
  const [draft, setDraft] = useState(() => {
    const value = mergeChoice(readDraft(key), readChoice(searchParams));
    return value.start || value.createdId || value.uncertain
      ? value
      : { ...value, ...defaultPeriod() };
  });
  const [petFormOpen, setPetFormOpen] = useState(false);
  const hasChoice = searchParams.has("servico");
  useEffect(() => {
    if (hasChoice) setSearchParams({}, { replace: true });
  }, [hasChoice, setSearchParams]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const running = useRef(false);
  const client = useQueryClient();
  const provider = useQuery({
    queryKey: ["booking-provider", providerId],
    queryFn: () => providerService.fetchProviderDetails(providerId),
  });
  const pets = useQuery({ queryKey: ["booking-pets", userId], queryFn: petService.list });
  const result = useQuery({
    queryKey: ["appointments", userId, draft.createdId],
    queryFn: () => appointmentService.get(draft.createdId),
    enabled: !!draft.createdId,
    refetchInterval: 15000,
  });
  const persist = (value: typeof draft) => {
    setDraft(value);
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* O estado em memória continua disponível. */
    }
  };
  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(draft));
    } catch {
      /* Storage indisponível. */
    }
  }, [key, draft]);
  const services: Service[] = (provider.data?.services || []).filter(
    (item: Service) => item.is_active
  );
  const selected = services.find((item) => item.id === draft.service);
  let preview: ReturnType<typeof bookingPreview> | undefined;
  let validation = "";
  if (selected && draft.start && draft.end) {
    try {
      if (!["DIARIA", "HORA"].includes(selected.billing_unit))
        throw new Error("Unidade de cobrança não informada.");
      preview = bookingPreview(
        Number(selected.price),
        selected.billing_unit,
        draft.start,
        draft.end
      );
      if (selected.billing_unit === "HORA")
        validation = operatingHoursError(provider.data?.operating_hours, draft.start, draft.end);
      if (validation) preview = undefined;
    } catch (err) {
      validation = (err as Error).message;
    }
  }
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (running.current || draft.uncertain || draft.createdId) return;
    if (!preview || !pets.data?.some((item) => item.id === draft.pet)) {
      setError(validation || "Selecione um serviço, um pet e um período válido.");
      return;
    }
    running.current = true;
    setBusy(true);
    setError("");
    // Persistir antes do POST impede repetição automática após timeout ou reload.
    persist({ ...draft, uncertain: true });
    try {
      const created = await appointmentService.create({
        service_id: draft.service,
        pet_id: draft.pet,
        start_time: preview.start,
        end_time: preview.end,
        notes: draft.notes || undefined,
      });
      client.setQueryData(["appointments", userId, created.id], created);
      persist({ ...draft, uncertain: false, createdId: created.id });
      void client.invalidateQueries({ queryKey: ["appointments", userId] });
    } catch (err) {
      const uncertain = !(err instanceof ApiError) || err.status === 0 || err.status >= 500;
      persist({ ...draft, uncertain });
      setError(err instanceof Error ? err.message : "Não foi possível enviar a solicitação.");
    } finally {
      running.current = false;
      setBusy(false);
    }
  };
  const update = (value: Partial<typeof draft>) =>
    setDraft((current) => ({ ...current, ...value }));
  const chooseService = (id: string) => {
    const next = services.find((item) => item.id === id);
    setDraft((current) => ({
      ...current,
      service: id,
      ...(next?.billing_unit && {
        end: fitEnd(next.billing_unit, current.start, current.end, next.category),
      }),
    }));
  };
  // O pet novo entra na lista na hora e já fica escolhido.
  const petCreated = (pet: Pet) => {
    client.setQueryData<Pet[]>(["booking-pets", userId], (list = []) => [
      ...list.filter((item) => item.id !== pet.id),
      pet,
    ]);
    update({ pet: pet.id });
  };
  const reconcile = async () => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError("");
    try {
      const list = await appointmentService.mine();
      const matches = list.filter(
        (item) =>
          item.service_id === draft.service &&
          item.pet_id === draft.pet &&
          new Date(item.start_time).getTime() === new Date(draft.start).getTime() &&
          new Date(item.end_time).getTime() === new Date(draft.end).getTime()
      );
      const found =
        matches.find((item) => !["CANCELADO", "RECUSADO"].includes(item.status)) || matches[0];
      if (found) {
        client.setQueryData(["appointments", userId, found.id], found);
        persist({ ...draft, uncertain: false, createdId: found.id });
      } else {
        persist({ ...draft, uncertain: false });
        setError("Não encontramos a solicitação. Confira os dados antes de reenviar.");
      }
    } catch {
      setError("Ainda não foi possível conferir o envio. Tente verificar novamente.");
    } finally {
      running.current = false;
      setBusy(false);
    }
  };
  const partnerRole = provider.data?.user?.role_id;
  const backLink = (partnerRole === 3 || partnerRole === 4) && (
    <BackLink to={`/${partnerRole === 3 ? "hotels" : "walkers"}/${providerId}`}>
      {partnerRole === 3 ? "Voltar para o hotel" : "Voltar para o pet sitter"}
    </BackLink>
  );
  if (draft.createdId)
    return (
      <section className="mx-auto max-w-3xl space-y-5 px-4 py-8">
        <header>
          {backLink}
          <h1 className="text-2xl font-bold sm:text-3xl">Sua solicitação</h1>
        </header>
        {result.isPending ? (
          <HamsterLoader message="Carregando agendamento..." />
        ) : result.isError ? (
          <div role="alert" className="space-y-3">
            <p>Não foi possível consultar a solicitação.</p>
            <Button onClick={() => void result.refetch()}>Tentar novamente</Button>
          </div>
        ) : (
          <>
            <AppointmentSituation appointment={result.data} />
            <AppointmentSummary
              appointment={result.data}
              onUpdated={(value) => client.setQueryData(["appointments", userId, value.id], value)}
            />
          </>
        )}
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild variant="outline">
            <Link to="/tutor/agendamentos">Meus Agendamentos</Link>
          </Button>
          <Button
            variant="soft"
            className="gap-2"
            onClick={() => persist({ ...EMPTY_DRAFT, ...defaultPeriod() })}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nova solicitação
          </Button>
        </div>
      </section>
    );
  const selectedPet = pets.data?.find((item) => item.id === draft.pet);
  const daily = selected?.billing_unit === "DIARIA";
  return (
    <section className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <header>
        {backLink}
        <h1 className="text-2xl font-bold sm:text-3xl">Solicitar agendamento</h1>
        {provider.data && (
          <p className="mt-1 break-words text-slate-600">{provider.data.business_name}</p>
        )}
      </header>
      {provider.isPending || pets.isPending ? (
        <HamsterLoader message="Carregando serviços e pets..." />
      ) : provider.isError || pets.isError ? (
        <div role="alert" className="space-y-3">
          <p>Não foi possível carregar os dados da reserva.</p>
          <Button
            onClick={() => {
              void provider.refetch();
              void pets.refetch();
            }}
          >
            Tentar novamente
          </Button>
        </div>
      ) : !services.length ? (
        <p>Nenhum serviço disponível para agendamento.</p>
      ) : (
        <>
          <form
            onSubmit={submit}
            className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"
          >
            <fieldset
              disabled={busy || draft.uncertain}
              className="min-w-0 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm disabled:opacity-70 sm:p-6"
            >
              <legend className="sr-only">Dados do agendamento</legend>
              <FormField id="booking-service" label="Serviço" required>
                <Select
                  value={selected?.id ?? ""}
                  onValueChange={(value) => value && chooseService(value)}
                >
                  <SelectTrigger id="booking-service">
                    <SelectValue placeholder="Selecione um serviço" />
                  </SelectTrigger>
                  <SelectContent>
                    {services.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}, {appointmentMoney(Number(item.price))}{" "}
                        {item.billing_unit === "DIARIA" ? "por diária" : "por hora"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>

              <div className="flex items-end gap-2">
                <FormField id="booking-pet" label="Pet" required className="min-w-0 flex-1">
                  {/* O Radix põe um select oculto ao lado do campo; o div evita a margem extra. */}
                  <div>
                    <Select
                      value={selectedPet?.id ?? ""}
                      onValueChange={(value) => value && update({ pet: value })}
                    >
                      <SelectTrigger id="booking-pet" disabled={!pets.data.length}>
                        <SelectValue placeholder="Selecione seu pet" />
                      </SelectTrigger>
                      <SelectContent>
                        {pets.data.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {[item.name, petKind(item)].filter(Boolean).join(", ")}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </FormField>
                <Button
                  type="button"
                  variant="soft"
                  className="shrink-0 gap-2"
                  onClick={() => setPetFormOpen(true)}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Novo pet
                </Button>
              </div>
              {!pets.data.length && (
                <p className="text-sm text-slate-600">Você ainda não possui pets cadastrados.</p>
              )}

              <BookingPeriodFields
                unit={selected?.billing_unit ?? "HORA"}
                start={draft.start}
                end={draft.end}
                onChange={(start, end) => update({ start, end })}
              />

              <FormField id="booking-notes" label="Observações (opcional)">
                <Textarea
                  id="booking-notes"
                  maxLength={2000}
                  placeholder="Rotina, medos, medicação"
                  value={draft.notes}
                  onChange={(event) => update({ notes: event.target.value })}
                />
              </FormField>
            </fieldset>

            <aside
              aria-label="Resumo"
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24"
            >
              <h2 className="text-lg font-bold">Resumo</h2>
              <dl className="space-y-2 text-sm">
                <SummaryRow label="Serviço">{selected?.name ?? "Escolha o serviço"}</SummaryRow>
                <SummaryRow label="Pet">{selectedPet?.name ?? "Escolha o pet"}</SummaryRow>
                {preview && (
                  <>
                    <SummaryRow label={daily ? "Entrada" : "Início"}>
                      {appointmentDate(draft.start)}
                    </SummaryRow>
                    <SummaryRow label={daily ? "Saída" : "Fim"}>
                      {appointmentDate(draft.end)}
                    </SummaryRow>
                    <SummaryRow label={daily ? "Diárias" : "Horas"}>{preview.quantity}</SummaryRow>
                  </>
                )}
              </dl>
              <div
                aria-live="polite"
                className="flex items-baseline justify-between gap-3 border-t border-slate-200 pt-4"
              >
                <span>Total</span>
                <span className="font-[family-name:var(--font-display)] text-2xl font-black text-[var(--color-secondary-700)]">
                  {preview ? appointmentMoney(preview.total) : "R$ --"}
                </span>
              </div>
              {validation && (
                <p role="alert" className="text-sm text-red-700">
                  {validation}
                </p>
              )}
              {error && (
                <p role="alert" className="text-sm text-red-700">
                  {error}
                </p>
              )}
              {draft.uncertain && (
                <div
                  role="alert"
                  className="space-y-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"
                >
                  <p>
                    O envio pode ter sido concluído. Confira Meus Agendamentos antes de solicitar
                    novamente.
                  </p>
                  <Button
                    type="button"
                    disabled={busy}
                    variant="outline"
                    onClick={() => void reconcile()}
                  >
                    Verificar solicitação
                  </Button>
                  <Link className="block underline" to="/tutor/agendamentos">
                    Conferir Meus Agendamentos
                  </Link>
                </div>
              )}
              <Button
                type="submit"
                size="lg"
                className="w-full gap-2"
                disabled={busy || !preview || !selectedPet || draft.uncertain}
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {busy ? "Enviando..." : "Enviar solicitação"}
              </Button>
              <p className="text-sm text-slate-600">
                {provider.data.payment_policy === "PRE_PAGO"
                  ? "Pagamento antecipado simulado antes da confirmação do parceiro."
                  : provider.data.payment_policy === "PRESENCIAL"
                    ? "Pagamento presencial. A solicitação depende da confirmação do parceiro."
                    : "A política de pagamento será informada na solicitação."}
              </p>
            </aside>
          </form>
          {/* Fora do form: o envio do cadastro não pode disparar a reserva. */}
          <PetFormDialog open={petFormOpen} onOpenChange={setPetFormOpen} onSaved={petCreated} />
        </>
      )}
    </section>
  );
}

function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="shrink-0 text-slate-600">{label}</dt>
      <dd className="min-w-0 break-words text-right font-medium text-slate-900">{children}</dd>
    </div>
  );
}
