import { CheckCircle2, Clock, CreditCard, Truck, XCircle, type LucideIcon } from "lucide-react";
import { cn } from "../../lib/utils";

/** action: falta algo da pessoa; waiting e progress: com o parceiro; ended: terminou sem concluir. */
export type SituationTone = "action" | "waiting" | "progress" | "success" | "ended";

const BLUE = "bg-[var(--color-secondary-100)] text-[var(--color-secondary-900)]";
const TONES: Record<SituationTone, { icon: LucideIcon; className: string }> = {
  action: {
    icon: CreditCard,
    className: "bg-[var(--color-primary-100)] text-[var(--color-primary-900)]",
  },
  waiting: { icon: Clock, className: BLUE },
  progress: { icon: Truck, className: BLUE },
  success: { icon: CheckCircle2, className: "bg-emerald-100 text-emerald-900" },
  ended: { icon: XCircle, className: "bg-slate-200 text-slate-800" },
};

/** A mesma situação em um selo, para linhas de tabela. */
export function SituationPill({
  tone,
  title,
  icon,
}: {
  tone: SituationTone;
  title: string;
  icon?: LucideIcon;
}) {
  const { icon: toneIcon, className } = TONES[tone];
  const Icon = icon ?? toneIcon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold md:whitespace-nowrap",
        className
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      {title}
    </span>
  );
}

/** Faixa no topo de pedidos e agendamentos: a cor diz a situação e o texto, o próximo passo. */
export function SituationBanner({
  tone,
  title,
  message,
  icon,
  large = false,
}: {
  tone: SituationTone;
  title: string;
  message: string;
  /** Troca o ícone padrão da situação. */
  icon?: LucideIcon;
  large?: boolean;
}) {
  const { icon: toneIcon, className } = TONES[tone];
  const Icon = icon ?? toneIcon;
  return (
    <div
      role={large ? "status" : undefined}
      className={cn(
        "flex items-center gap-3 px-5",
        large ? "py-5 sm:gap-4 sm:px-6" : "py-3",
        className
      )}
    >
      <Icon className={cn("shrink-0", large ? "size-8" : "size-5")} aria-hidden="true" />
      <div className={cn("min-w-0", !large && "text-sm")}>
        <p className={cn("font-bold", large && "text-xl font-[family-name:var(--font-display)]")}>
          {title}
        </p>
        <p>{message}</p>
      </div>
    </div>
  );
}
