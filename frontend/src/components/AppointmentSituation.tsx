import { CalendarX2, CheckCircle2, Clock, CreditCard, type LucideIcon } from "lucide-react";
import { Steps } from "./ui/steps";
import {
  appointmentSteps,
  tutorSituation,
  type AppointmentTone,
} from "../lib/appointmentProgress";
import type { Appointment } from "../lib/services/appointmentService";
import { cn } from "../lib/utils";

const TONES: Record<AppointmentTone, { icon: LucideIcon; className: string }> = {
  waiting: { icon: Clock, className: "bg-amber-50 text-amber-800" },
  action: {
    icon: CreditCard,
    className: "bg-[var(--color-primary-50)] text-[var(--color-primary-700)]",
  },
  success: { icon: CheckCircle2, className: "bg-emerald-50 text-emerald-700" },
  ended: { icon: CalendarX2, className: "bg-slate-100 text-slate-700" },
};

/** Destaque da tela da solicitação: situação, próximo passo e etapas. */
export function AppointmentSituation({ appointment }: { appointment: Appointment }) {
  const { tone, title, message } = tutorSituation(appointment);
  const progress = appointmentSteps(appointment);
  const { icon: Icon, className } = TONES[tone];
  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div role="status" className="flex items-start gap-4">
        <span
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-full",
            className
          )}
        >
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <div>
          <p className="text-lg font-bold text-slate-900 font-[family-name:var(--font-display)]">
            {title}
          </p>
          <p className="mt-0.5 text-slate-600">{message}</p>
        </div>
      </div>
      {progress && (
        <Steps
          label="Etapas do agendamento"
          steps={progress.steps}
          current={progress.current}
        />
      )}
    </div>
  );
}
