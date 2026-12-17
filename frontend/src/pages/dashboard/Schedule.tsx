import { useEffect, useState } from "react";
import { addDays, format, isSameDay, parseISO, startOfDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Bell, CalendarDays, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { Button } from "../../components/ui/button";
import { FormField } from "../../components/ui/form-field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { HamsterLoader } from "../../components/ui/HamsterLoader";
import { SearchField } from "../../components/dashboard/ListCard";
import { ListPagination } from "../../components/dashboard/ListPagination";
import { PageHeader } from "../../components/dashboard/PageHeader";
import { PartnerAppointmentCard } from "../../components/PartnerAppointmentCard";
import { PartnerRequestRow } from "../../components/PartnerRequestRow";
import { usePagedList } from "../../lib/hooks/usePagedList";
import { usePartnerAppointments } from "../../lib/hooks/usePartnerAppointments";
import { partnerPending } from "../../lib/notices";
import { appointmentsOnDay, scheduleDays } from "../../lib/partnerSchedule";
import { APPOINTMENT_LABELS } from "../../lib/appointmentBooking";
import type { Appointment, AppointmentStatus } from "../../lib/services/appointmentService";
import { cn } from "../../lib/utils";

/** Poucas por vez: a agenda do dia precisa continuar à vista. */
const QUEUE_SIZE = 2;
const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** A solicitação já está no topo: aqui só aponta para lá, sem repetir os botões. */
function QueuedNote({ item }: { item: Appointment }) {
  return (
    <p className="rounded-2xl border border-dashed border-[var(--color-primary-300)] bg-[var(--color-primary-50)] px-5 py-3 text-sm text-[var(--color-primary-900)]">
      <span className="font-semibold">
        {[item.pet?.name, item.service?.name].filter(Boolean).join(" · ")}
      </span>{" "}
      espera sua resposta no topo da tela.
    </p>
  );
}

export function Schedule() {
  const [date, setDate] = useState(() => startOfDay(new Date()));
  const [view, setView] = useState<"day" | "week">("day");
  const [status, setStatus] = useState<AppointmentStatus | "all">("all");
  const [now, setNow] = useState(Date.now);
  const [queuePage, setQueuePage] = useState(0);
  const [search, setSearch] = useState("");
  // Solicitação com a confirmação aberta: fica no lugar mesmo que a situação mude.
  const [held, setHeld] = useState<string | null>(null);
  const query = usePartnerAppointments();
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const all = query.data || [];
  const pending = partnerPending(all, now);
  const heldItem = all.find((item) => item.id === held);
  const queue = (
    heldItem && !pending.some((item) => item.id === held) ? [heldItem, ...pending] : [...pending]
  ).sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());
  const queued = new Set(queue.map((item) => item.id));
  const queuePages = Math.ceil(queue.length / QUEUE_SIZE);
  const heldIndex = queue.findIndex((item) => item.id === held);
  const currentQueuePage =
    heldIndex >= 0
      ? Math.floor(heldIndex / QUEUE_SIZE)
      : Math.min(queuePage, Math.max(0, queuePages - 1));
  const firstShown = currentQueuePage * QUEUE_SIZE;
  const shown = queue.slice(firstShown, firstShown + QUEUE_SIZE);

  const days = scheduleDays(date, view);
  const week = scheduleDays(date, "week");
  const items = all.filter((item) => status === "all" || item.status === status);
  // A busca olha todas as datas: quem procura um pet não sabe em que dia ele vem.
  const term = search.trim().toLocaleLowerCase("pt-BR");
  const startOf = (item: Appointment) => new Date(item.start_time).getTime();
  const results = term
    ? items
        .filter((item) =>
          [item.pet?.name, item.pet?.tutor?.full_name, item.service?.name]
            .join(" ")
            .toLocaleLowerCase("pt-BR")
            .includes(term)
        )
        .sort((a, b) => {
          const next = Number(startOf(b) >= now) - Number(startOf(a) >= now);
          return next || (startOf(a) >= now ? startOf(a) - startOf(b) : startOf(b) - startOf(a));
        })
    : [];
  const paged = usePagedList(results, `${term}|${status}`);
  const hasItems = days.some((day) => appointmentsOnDay(items, day).length > 0);
  const today = appointmentsOnDay(all, new Date(now)).filter(
    (item) => item.status === "CONFIRMADO"
  ).length;
  const period =
    view === "day"
      ? format(date, "d 'de' MMMM 'de' yyyy", { locale: ptBR })
      : `${format(days[0], "dd/MM/yyyy")} a ${format(days[6], "dd/MM/yyyy")}`;
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  return (
    <section className="min-w-0 space-y-6 pb-8" aria-label="Agenda do parceiro">
      <PageHeader
        title="Agenda"
        description={
          query.data
            ? `${plural(pending.length, "solicitação espera", "solicitações esperam")} sua resposta e ${plural(today, "atendimento confirmado", "atendimentos confirmados")} para hoje.`
            : "Solicitações e atendimentos dos seus serviços."
        }
        actions={
          <Button
            variant="outline"
            className="gap-2"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Atualizar agenda
          </Button>
        }
      />

      {query.isError && (
        <div role="alert" className="space-y-2 rounded-2xl border border-red-200 bg-red-50 p-4">
          <p>
            {query.data
              ? "Não foi possível atualizar a agenda. Os dados abaixo podem estar desatualizados."
              : "Não foi possível carregar a agenda."}
          </p>
          <Button variant="outline" onClick={() => void query.refetch()}>
            Tentar novamente
          </Button>
        </div>
      )}

      {queue.length > 0 && (
        <section
          aria-label="Esperando sua resposta"
          className="space-y-3 rounded-2xl border border-[var(--color-primary-200)] bg-[var(--color-primary-50)] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Bell className="size-5 text-[var(--color-primary-700)]" aria-hidden="true" />
              Esperando sua resposta ({pending.length})
            </h2>
            {queuePages > 1 && (
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <span aria-live="polite">
                  {firstShown + 1} a {firstShown + shown.length} de {queue.length}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Solicitações anteriores"
                  disabled={currentQueuePage === 0}
                  onClick={() => setQueuePage(currentQueuePage - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Mais solicitações"
                  disabled={currentQueuePage >= queuePages - 1}
                  onClick={() => setQueuePage(currentQueuePage + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
          {shown.map((item) => (
            <PartnerRequestRow
              key={item.id}
              appointment={item}
              now={now}
              onConfirming={(open) => setHeld(open ? item.id : null)}
            />
          ))}
        </section>
      )}

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-lg font-bold text-slate-900" aria-live="polite">
            {period}
          </p>
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Navegação do período"
          >
            <Button
              variant="outline"
              size="icon"
              aria-label={view === "day" ? "Dia anterior" : "Semana anterior"}
              onClick={() => setDate((current) => addDays(current, view === "day" ? -1 : -7))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="soft" onClick={() => setDate(startOfDay(new Date()))}>
              Hoje
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label={view === "day" ? "Próximo dia" : "Próxima semana"}
              onClick={() => setDate((current) => addDays(current, view === "day" ? 1 : 7))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-2" role="group" aria-label="Dias da semana">
          {week.map((day) => {
            const dayItems = appointmentsOnDay(items, day);
            const waiting = dayItems.some((item) => queued.has(item.id));
            const selected = view === "day" && isSameDay(day, date);
            const isToday = isSameDay(day, now);
            return (
              <button
                key={day.toISOString()}
                type="button"
                aria-pressed={selected}
                aria-label={`${format(day, "EEEE, d 'de' MMMM", { locale: ptBR })}: ${plural(dayItems.length, "agendamento", "agendamentos")}${waiting ? ", com solicitação esperando resposta" : ""}`}
                onClick={() => {
                  setDate(day);
                  setView("day");
                }}
                className={cn(
                  "flex min-w-0 flex-col items-center gap-0.5 rounded-xl border py-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-secondary-600)]",
                  selected
                    ? "border-[var(--color-primary-500)] bg-[var(--color-primary-500)] text-[var(--color-primary-950)]"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-[var(--color-primary-50)]",
                  isToday && !selected && "border-[var(--color-primary-500)]"
                )}
              >
                <span>{isToday ? "Hoje" : format(day, "EEEEEE", { locale: ptBR })}</span>
                <span className={cn("text-lg font-bold", !selected && "text-slate-900")}>
                  {format(day, "d")}
                </span>
                <span
                  className={cn(
                    "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-semibold",
                    dayItems.length > 0 &&
                      (selected
                        ? "bg-white text-[var(--color-primary-950)]"
                        : waiting
                          ? "bg-[var(--color-primary-100)] text-[var(--color-primary-900)]"
                          : "bg-[var(--color-secondary-100)] text-[var(--color-secondary-900)]")
                  )}
                >
                  {dayItems.length || ""}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-end gap-4 border-t border-slate-100 pt-4">
          <FormField id="schedule-search" label="Buscar em todas as datas" className="w-full sm:w-72">
            <SearchField
              id="schedule-search"
              label="Buscar em todas as datas"
              placeholder="Pet, tutor ou serviço"
              value={search}
              onChange={setSearch}
              className="lg:w-full"
            />
          </FormField>
          <div
            className="flex gap-1 rounded-lg bg-slate-100 p-1"
            role="group"
            aria-label="Visualização da agenda"
          >
            {(["day", "week"] as const).map((value) => (
              <Button
                key={value}
                variant={view === value ? "default" : "ghost"}
                aria-pressed={view === value}
                onClick={() => setView(value)}
              >
                {value === "day" ? "Dia" : "Semana"}
              </Button>
            ))}
          </div>
          <label className="block min-w-0 space-y-1 text-sm">
            Data da agenda
            <input
              type="date"
              value={format(date, "yyyy-MM-dd")}
              onChange={(event) => {
                const next = parseISO(event.target.value);
                if (Number.isFinite(next.getTime())) setDate(startOfDay(next));
              }}
              className="block max-w-full rounded-md border p-2"
            />
          </label>
          <FormField id="schedule-status" label="Status" className="w-full sm:w-56">
            <Select
              value={status}
              onValueChange={(value) => value && setStatus(value as typeof status)}
            >
              <SelectTrigger id="schedule-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {Object.entries(APPOINTMENT_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        </div>
      </div>

      {query.isPending ? (
        <HamsterLoader message="Carregando agenda..." />
      ) : term ? (
        <section aria-label="Resultado da busca" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900" aria-live="polite">
              {results.length
                ? plural(results.length, "agendamento encontrado", "agendamentos encontrados")
                : "Nenhum agendamento encontrado"}
            </h2>
            <Button variant="outline" onClick={() => setSearch("")}>
              Limpar busca
            </Button>
          </div>
          {paged.items.map((item) =>
            queued.has(item.id) ? (
              <QueuedNote key={item.id} item={item} />
            ) : (
              <PartnerAppointmentCard key={item.id} appointment={item} now={now} />
            )
          )}
          {results.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <ListPagination {...paged} nouns={["agendamento", "agendamentos"]} />
            </div>
          )}
        </section>
      ) : (
        <>
          {!query.isError && !hasItems && (
            <div
              role="status"
              className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-700"
            >
              <CalendarDays
                className="size-8 text-[var(--color-secondary-700)]"
                aria-hidden="true"
              />
              <p>
                Nenhum agendamento {status === "all" ? "" : "com este status "}neste{" "}
                {view === "day" ? "dia" : "período"}.
              </p>
            </div>
          )}
          {hasItems && (
            <div className="space-y-8" aria-busy={query.isFetching}>
              {days.map((day) => {
                const dayItems = appointmentsOnDay(items, day);
                // Usa todos os horários reais, inclusive madrugada e hospedagens que atravessam dias.
                const slotOf = (start: string) =>
                  Math.max(new Date(start).getTime(), day.getTime());
                const slots = [...new Set(dayItems.map((item) => slotOf(item.start_time)))];
                return (
                  <section
                    key={day.toISOString()}
                    aria-label={format(day, "dd/MM/yyyy")}
                    className="space-y-3"
                  >
                    <h2 className="text-lg font-bold text-slate-900 first-letter:uppercase">
                      {format(day, "EEEE, d 'de' MMMM", { locale: ptBR })}
                    </h2>
                    {!dayItems.length ? (
                      <p className="text-sm text-slate-600">Nenhum agendamento neste dia.</p>
                    ) : (
                      slots.map((slot) => (
                        <div
                          key={slot}
                          className="grid min-w-0 gap-2 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-4"
                        >
                          <time
                            dateTime={new Date(slot).toISOString()}
                            className="text-base font-bold text-slate-900 sm:pt-3"
                          >
                            {format(slot, "HH:mm")}
                          </time>
                          <div className="min-w-0 space-y-3">
                            {dayItems
                              .filter((item) => slotOf(item.start_time) === slot)
                              .map((item) =>
                                queued.has(item.id) ? (
                                  <QueuedNote key={item.id} item={item} />
                                ) : (
                                  <PartnerAppointmentCard
                                    key={item.id}
                                    appointment={item}
                                    now={now}
                                    startedBefore={new Date(item.start_time) < day}
                                  />
                                )
                              )}
                          </div>
                        </div>
                      ))
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </>
      )}
      <p className="text-xs text-slate-600">Horários no seu fuso: {timezone}.</p>
    </section>
  );
}
