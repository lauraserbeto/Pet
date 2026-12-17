import { CalendarDays } from "lucide-react";
import { appointmentMoney } from "../lib/appointmentBooking";
import { appointmentPeriod, paymentLabel } from "../lib/appointmentDisplay";
import type { Appointment } from "../lib/services/appointmentService";
import { PartnerAppointmentActions } from "./PartnerAppointmentActions";

/** Solicitação em uma linha, para responder sem empurrar a agenda para baixo. */
export function PartnerRequestRow({
  appointment: item,
  now,
  onConfirming,
}: {
  appointment: Appointment;
  now: number;
  onConfirming: (open: boolean) => void;
}) {
  const tutor = item.pet?.tutor;
  return (
    <article
      aria-label={item.service?.name || "Agendamento"}
      className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="min-w-0 flex-1 break-words">
          <h3 className="font-bold text-slate-900">
            {[item.pet?.name, item.service?.name].filter(Boolean).join(" · ")}
          </h3>
          <p className="flex items-start gap-1.5 font-semibold text-slate-900">
            <CalendarDays className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {appointmentPeriod(item)}
          </p>
          <p>
            {tutor && <span>Tutor: {tutor.full_name}</span>}
            {tutor && " · "}
            <span className="font-semibold text-slate-900">
              {appointmentMoney(item.total_price)}
            </span>{" "}
            <span>· {paymentLabel(item)}</span>
          </p>
        </div>
        <div className="shrink-0">
          <PartnerAppointmentActions appointment={item} now={now} onOpenChange={onConfirming} />
        </div>
      </div>
      {(tutor?.phone || item.notes) && (
        <details className="mt-1">
          <summary className="w-fit cursor-pointer font-semibold text-[var(--color-secondary-700)]">
            {item.notes ? "Ver observações do tutor" : "Ver contato do tutor"}
          </summary>
          <div className="mt-1 space-y-1 break-words">
            {item.notes && <p className="whitespace-pre-wrap">{item.notes}</p>}
            {tutor?.phone && <p>Telefone: {tutor.phone}</p>}
          </div>
        </details>
      )}
    </article>
  );
}
