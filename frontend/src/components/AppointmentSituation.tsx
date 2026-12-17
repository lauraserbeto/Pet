import type { ReactNode } from "react";
import { CalendarCheck, CreditCard, PawPrint, Send, type LucideIcon } from "lucide-react";
import { appointmentSteps, tutorSituation, type AppointmentStep } from "../lib/appointmentProgress";
import type { Appointment } from "../lib/services/appointmentService";
import { IconSteps } from "./ui/icon-steps";
import { SituationBanner } from "./ui/situation-banner";

const ICONS: Record<AppointmentStep, LucideIcon> = {
  Solicitação: Send,
  Pagamento: CreditCard,
  Confirmação: CalendarCheck,
  Atendimento: PawPrint,
};

/** Destaque do agendamento: situação, próximo passo, etapas e, se houver, o que fazer agora. */
export function AppointmentSituation({
  appointment,
  children,
}: {
  appointment: Appointment;
  children?: ReactNode;
}) {
  const progress = appointmentSteps(appointment);
  return (
    <section
      aria-label="Situação do agendamento"
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <SituationBanner {...tutorSituation(appointment)} large />
      {progress && (
        <div className="p-6 sm:px-4 sm:py-8">
          <IconSteps
            label="Etapas do agendamento"
            steps={progress.steps.map((label) => ({ label, icon: ICONS[label] }))}
            current={progress.current}
          />
        </div>
      )}
      {children}
    </section>
  );
}
