import { Bell, CalendarDays, Hotel, NotebookPen, PawPrint, Phone, User } from "lucide-react";
import { appointmentMoney } from "../lib/appointmentBooking";
import { appointmentPeriod, isHotelService, paymentLabel } from "../lib/appointmentDisplay";
import { partnerSituation } from "../lib/partnerSchedule";
import type { Appointment } from "../lib/services/appointmentService";
import { PartnerAppointmentActions } from "./PartnerAppointmentActions";
import { SituationBanner } from "./ui/situation-banner";

/** Agendamento visto pelo hotel ou pet sitter: situação, quem, quando e o que fazer. */
export function PartnerAppointmentCard({
  appointment: item,
  now,
  startedBefore = false,
}: {
  appointment: Appointment;
  now: number;
  /** O atendimento começou antes do dia em que o cartão aparece. */
  startedBefore?: boolean;
}) {
  const situation = partnerSituation(item, now);
  const tutor = item.pet?.tutor;
  const Icon = isHotelService(item) ? Hotel : PawPrint;
  return (
    <article
      aria-label={item.service?.name || "Agendamento"}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <SituationBanner {...situation} icon={situation.tone === "action" ? Bell : undefined} />
      <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 gap-4">
          <span className="hidden size-14 shrink-0 items-center justify-center rounded-xl bg-[var(--color-secondary-50)] text-[var(--color-secondary-700)] sm:flex">
            <Icon className="size-7" aria-hidden="true" />
          </span>
          <div className="min-w-0 space-y-1 break-words text-sm text-slate-700">
            <h3 className="text-base font-bold text-slate-900">
              {[item.pet?.name, item.service?.name].filter(Boolean).join(" · ")}
            </h3>
            <p className="flex items-start gap-1.5 font-semibold text-slate-900">
              <CalendarDays className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {appointmentPeriod(item)}
            </p>
            {startedBefore && <p className="font-medium">Atendimento iniciado em dia anterior.</p>}
            {tutor && (
              <p className="flex items-start gap-1.5">
                <User className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>Tutor: {tutor.full_name}</span>
              </p>
            )}
            {tutor?.phone && (
              <p className="flex items-start gap-1.5">
                <Phone className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>Telefone: {tutor.phone}</span>
              </p>
            )}
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-3 lg:max-w-64 lg:items-end lg:text-right">
          <div>
            <p className="text-xl font-extrabold text-slate-900 font-[family-name:var(--font-display)]">
              {appointmentMoney(item.total_price)}
            </p>
            <p className="text-sm text-slate-600">{paymentLabel(item)}</p>
          </div>
          <PartnerAppointmentActions appointment={item} now={now} />
        </div>
      </div>
      {item.notes && (
        <div className="flex gap-2 border-t border-[var(--color-primary-200)] bg-[var(--color-primary-50)] px-5 py-3 text-sm text-[var(--color-primary-900)]">
          <NotebookPen className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p className="min-w-0 whitespace-pre-wrap break-words">
            <span className="font-semibold">Observações do tutor:</span> {item.notes}
          </p>
        </div>
      )}
    </article>
  );
}
