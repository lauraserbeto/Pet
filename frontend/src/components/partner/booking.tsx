import { useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { CalendarDays } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { useAuth } from "../../contexts/AuthContext";
import { bookingPreview } from "../../lib/appointmentBooking";
import { bookingDraftKey, bookingUrl, readDraft } from "../../lib/bookingDraft";
import { normalizePaymentPolicy } from "../../lib/constants/paymentPolicy";
import { addHours, defaultEnd, fitEnd, MAX_HOURS, moveEnd, moveStart } from "../../lib/bookingPeriod";
import { nextOpenDay, openingTime, operatingHoursError } from "../../lib/operatingHours";
import { BILLING_UNIT_LABELS, type BillingUnit } from "../../lib/services/serviceService";
import { isNonTutorAccount, TUTOR_ONLY_MESSAGE } from "../../lib/tutorOnly";
import { formatMoney } from "../../lib/utils/masks";
import { cn } from "../../lib/utils";

export type PublicService = {
  id: string;
  name: string;
  price: number;
  description?: string | null;
  billing_unit?: BillingUnit;
  category?: string;
};

const pad = (value: number) => String(value).padStart(2, "0");
const toDate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const inDays = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};
/**
 * Serviço e período escolhidos na página do parceiro.
 *
 * Começa pelo rascunho da reserva, se houver. Enquanto a pessoa não mexer em
 * nada, o formulário abre como estava: só uma mudança feita aqui é levada.
 */
export function useBookingChoice(providerId: string, services: PublicService[], hours?: unknown) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const initial = useMemo(() => {
    const draft = user ? readDraft(bookingDraftKey(user.id, providerId)) : null;
    const known = draft && services.some((item) => item.id === draft.service);
    if (draft && known && draft.start && draft.end)
      return { service: draft.service, start: draft.start, end: draft.end, kept: true };

    const service = services[0];
    // Atendimento por hora começa no primeiro dia em que o pet sitter atende.
    const day = service?.billing_unit === "HORA" ? nextOpenDay(hours, inDays(1)) : inDays(1);
    const start = `${toDate(day)}T${openingTime(hours, day) ?? "09:00"}`;
    const end = defaultEnd(service?.billing_unit ?? "DIARIA", start, service?.category);
    // Rascunho sem período (ou já enviado) também é da pessoa: não sobrescrever calado.
    const kept = !!draft && !!(draft.createdId || draft.uncertain || draft.start || draft.end);
    return { service: service?.id ?? "", start, end, kept };
    // Recalcular ao trocar de conta ou parceiro; a lista de serviços vem com ele.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, providerId, services]);

  const [change, setChange] = useState<Partial<{ service: string; start: string; end: string }>>(
    {}
  );
  const choice = {
    service: change.service ?? initial.service,
    start: change.start ?? initial.start,
    end: change.end ?? initial.end,
  };
  const service = services.find((item) => item.id === choice.service);
  const unit: BillingUnit = service?.billing_unit ?? "DIARIA";

  let total: { quantity: number; total: number } | null = null;
  let error = "";
  if (service) {
    try {
      total = bookingPreview(service.price, unit, choice.start, choice.end);
      if (unit === "HORA") error = operatingHoursError(hours, choice.start, choice.end);
      if (error) total = null;
    } catch (err) {
      error = (err as Error).message;
    }
  }

  const touched = Object.keys(change).length > 0;
  const [periodTouched, setPeriodTouched] = useState(false);
  return {
    ...choice,
    selected: service,
    unit,
    total,
    error,
    /** Parceiro e admin veem preço e serviços, mas não reservam. */
    tutorOnly: isNonTutorAccount(user),
    periodTouched: periodTouched || initial.kept,
    update: (next: Partial<typeof choice>) => {
      if (!next.service) setPeriodTouched(true);
      setChange((current) => ({ ...current, ...next }));
    },
    book: () => navigate(bookingUrl(providerId, touched || !initial.kept ? choice : undefined)),
  };
}
export type Booking = ReturnType<typeof useBookingChoice>;

const quantityText = (quantity: number, unit: BillingUnit) =>
  unit === "DIARIA"
    ? `${quantity} ${quantity === 1 ? "diária" : "diárias"}`
    : `${quantity} ${quantity === 1 ? "hora" : "horas"}`;

/** Serviços como opções: escolher aqui muda o preço e o total do cartão. */
export function ServiceOptions({
  services,
  booking,
  emptyText,
}: {
  services: PublicService[];
  booking: Booking;
  emptyText: string;
}) {
  if (services.length === 0)
    return (
      <p className="rounded-2xl bg-slate-50 px-4 py-10 text-center text-slate-600">{emptyText}</p>
    );
  return (
    <fieldset className="space-y-3">
      <legend className="sr-only">Serviço</legend>
      {services.map((service) => {
        const checked = booking.service === service.id;
        return (
          <label
            key={service.id}
            className={cn(
              "flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 transition-colors focus-within:ring-2 focus-within:ring-[var(--color-secondary-600)] focus-within:ring-offset-2 sm:px-5",
              checked
                ? "border-[var(--color-primary-500)] bg-[var(--color-primary-50)]"
                : "border-slate-200 hover:border-[var(--color-primary-300)]"
            )}
          >
            <input
              type="radio"
              name="partner-service"
              checked={checked}
              onChange={() =>
                booking.update({
                  service: service.id,
                  // Outra unidade, ou creche no lugar de hospedagem, pede outro fim.
                  ...(((service.billing_unit ?? "DIARIA") !== booking.unit ||
                    service.category !== booking.selected?.category) && {
                    end: fitEnd(
                      service.billing_unit ?? "DIARIA",
                      booking.start,
                      // Sem mudança da pessoa, vale o padrão do serviço novo.
                      booking.periodTouched ? booking.end : booking.start,
                      service.category
                    ),
                  }),
                })
              }
              className={cn(
                "h-[22px] w-[22px] shrink-0 cursor-pointer appearance-none rounded-full bg-white outline-none transition-[border-width]",
                checked
                  ? "border-[7px] border-[var(--color-primary-500)]"
                  : "border-2 border-slate-300"
              )}
            />
            <span className="min-w-0 flex-1">
              <span className="block break-words font-semibold text-slate-900">{service.name}</span>
              {service.description && (
                <span className="mt-0.5 block text-sm text-slate-600">{service.description}</span>
              )}
            </span>
            <span className="shrink-0 text-right">
              <span className="block font-bold text-slate-900">{formatMoney(service.price)}</span>
              {service.billing_unit && (
                <span className="text-sm text-slate-600">
                  {BILLING_UNIT_LABELS[service.billing_unit]}
                </span>
              )}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

type CardProps = {
  booking: Booking;
  partner: "hotel" | "sitter";
  paymentPolicy?: string | null;
  children?: ReactNode;
};

const actionLabel = (partner: CardProps["partner"]) =>
  partner === "hotel" ? "Reservar agora" : "Agendar";

/** Preço, período e total. O pet é escolhido na etapa seguinte, já com login. */
export function BookingCard({ booking, partner, paymentPolicy, children }: CardProps) {
  const { selected, unit, total, error, start, end, update } = booking;
  const name = partner === "hotel" ? "o hotel" : "o pet sitter";

  if (!selected)
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-6">
        <p className="font-bold text-slate-900">Sem serviços disponíveis</p>
        <p className="mt-1 text-sm text-slate-600">
          Não dá para {partner === "hotel" ? "reservar" : "agendar"} neste momento.
        </p>
        {children}
      </section>
    );

  return (
    <section
      aria-label={partner === "hotel" ? "Reserva" : "Agendamento"}
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_44px_-26px_rgb(32_99_144/0.55)]"
    >
      <p className="text-slate-600">
        <span className="font-[family-name:var(--font-display)] text-3xl font-black text-[var(--color-secondary-700)]">
          {formatMoney(selected.price)}
        </span>{" "}
        {selected.billing_unit && BILLING_UNIT_LABELS[selected.billing_unit]}
      </p>
      <p className="mt-0.5 break-words font-semibold text-slate-900">{selected.name}</p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {unit === "DIARIA" ? (
          <>
            <Field id="booking-start" label="Entrada">
              <Input
                id="booking-start"
                type="date"
                min={toDate(new Date())}
                value={start.slice(0, 10)}
                onChange={(event) => {
                  const next = event.target.value + start.slice(10);
                  update({ start: next, end: moveStart(start, end, next) });
                }}
              />
            </Field>
            <Field id="booking-end" label="Saída">
              <Input
                id="booking-end"
                type="date"
                min={start.slice(0, 10)}
                value={end.slice(0, 10)}
                onChange={(event) => update({ end: moveEnd(start, end, event.target.value) })}
              />
            </Field>
          </>
        ) : (
          <HourFields booking={booking} />
        )}
      </div>

      <div
        aria-live="polite"
        className="mt-4 flex items-baseline justify-between gap-3 border-t border-slate-200 py-4"
      >
        {total ? (
          <>
            <span>{quantityText(total.quantity, unit)}</span>
            <span className="font-[family-name:var(--font-display)] text-2xl font-black text-[var(--color-secondary-700)]">
              {formatMoney(total.total)}
            </span>
          </>
        ) : (
          <span className="text-sm text-red-700">{error}</span>
        )}
      </div>

      {booking.tutorOnly ? (
        <p className="rounded-xl bg-slate-100 text-center font-semibold text-slate-700 p-4">{TUTOR_ONLY_MESSAGE}</p>
      ) : (
        <>
          <Button
            type="button"
            disabled={!total}
            onClick={booking.book}
            className="h-13 w-full gap-2 rounded-xl text-base font-extrabold"
          >
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
            {actionLabel(partner)}
          </Button>
          <p className="mt-3 text-sm text-slate-600">
            {normalizePaymentPolicy(paymentPolicy) === "PRE_PAGO"
              ? `Na próxima etapa, você escolhe o pet. O pagamento é antecipado (simulado) e vem antes de ${name} confirmar.`
              : `Você ainda não paga nada. Na próxima etapa, escolha o pet; ${name} confirma e o pagamento é no local.`}
          </p>
        </>
      )}
      {children}
    </section>
  );
}

function HourFields({ booking: { start, end, update } }: { booking: Booking }) {
  const hours = Math.min(
    MAX_HOURS,
    Math.max(1, Math.ceil((new Date(end).getTime() - new Date(start).getTime()) / 3_600_000) || 1)
  );
  const move = (next: string) => update({ start: next, end: addHours(next, hours) });
  return (
    <>
      <Field id="booking-day" label="Data">
        <Input
          id="booking-day"
          type="date"
          min={toDate(new Date())}
          value={start.slice(0, 10)}
          onChange={(event) => move(event.target.value + start.slice(10))}
        />
      </Field>
      <Field id="booking-time" label="Início">
        <Input
          id="booking-time"
          type="time"
          value={start.slice(11)}
          onChange={(event) => move(`${start.slice(0, 11)}${event.target.value}`)}
        />
      </Field>
      <Field id="booking-hours" label="Duração" className="col-span-2">
        <Select
          value={String(hours)}
          onValueChange={(value) => update({ end: addHours(start, Number(value)) })}
        >
          <SelectTrigger id="booking-hours">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Array.from({ length: MAX_HOURS }, (_, index) => (
              <SelectItem key={index + 1} value={String(index + 1)}>
                {quantityText(index + 1, "HORA")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
    </>
  );
}

function Field({
  id,
  label,
  className,
  children,
}: {
  id: string;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

/** Celular: total e botão sempre à mão, sem repetir o cartão inteiro. */
export function MobileBookingBar({ booking, partner }: Pick<CardProps, "booking" | "partner">) {
  if (!booking.selected) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
      <div className="min-w-0">
        <p className="text-sm text-slate-600">
          {booking.total
            ? `Total, ${quantityText(booking.total.quantity, booking.unit)}`
            : "Confira o período"}
        </p>
        <p className="font-bold text-slate-900">
          {booking.total ? formatMoney(booking.total.total) : booking.error}
        </p>
      </div>
      {booking.tutorOnly ? (
        <p className="ml-auto flex-1 rounded-xl bg-slate-100 text-center font-semibold text-slate-700 p-3 text-sm sm:max-w-xs">
          {TUTOR_ONLY_MESSAGE}
        </p>
      ) : (
        <Button
          type="button"
          disabled={!booking.total}
          onClick={booking.book}
          aria-label={`${actionLabel(partner)}, barra inferior`}
          className="ml-auto h-12 flex-1 rounded-xl text-base font-extrabold sm:max-w-xs"
        >
          {actionLabel(partner)}
        </Button>
      )}
    </div>
  );
}
