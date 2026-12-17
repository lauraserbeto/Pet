import { CheckCircle2, CreditCard, Truck, XCircle, type LucideIcon } from "lucide-react";
import { orderSituation, type OrderTone } from "../../lib/orderProgress";
import { cn } from "../../lib/utils";

const TONES: Record<OrderTone, { icon: LucideIcon; className: string }> = {
  action: {
    icon: CreditCard,
    className: "bg-[var(--color-primary-100)] text-[var(--color-primary-900)]",
  },
  success: { icon: CheckCircle2, className: "bg-emerald-100 text-emerald-900" },
  progress: {
    icon: Truck,
    className: "bg-[var(--color-secondary-100)] text-[var(--color-secondary-900)]",
  },
  ended: { icon: XCircle, className: "bg-slate-200 text-slate-800" },
};

/** Faixa no topo do pedido: a cor diz a situação e o texto diz o próximo passo. */
export function OrderSituation({ status, large = false }: { status: string; large?: boolean }) {
  const { tone, title, message } = orderSituation(status);
  const { icon: Icon, className } = TONES[tone];
  return (
    <div
      role={large ? "status" : undefined}
      className={cn("flex items-center gap-3 px-5", large ? "py-5 sm:gap-4 sm:px-6" : "py-3", className)}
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
