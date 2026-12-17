import { Check, CreditCard, Home, Package, ShoppingBag, Truck } from "lucide-react";
import { orderStep } from "../../lib/orderProgress";
import { cn } from "../../lib/utils";

const STEPS = [
  { label: "Pedido feito", icon: ShoppingBag },
  { label: "Pagamento", icon: CreditCard },
  { label: "Preparação", icon: Package },
  { label: "Envio", icon: Truck },
  { label: "Concluído", icon: Home },
];

/** Etapas do pedido: em linha no computador e em coluna no celular. */
export function OrderSteps({ status }: { status: string }) {
  const current = orderStep(status);
  if (current === null) return null;
  return (
    <ol aria-label="Etapas do pedido" className="flex flex-col sm:flex-row">
      {STEPS.map(({ label, icon: Icon }, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li
            key={label}
            aria-current={active ? "step" : undefined}
            className="relative flex items-center gap-4 pb-6 last:pb-0 sm:flex-1 sm:flex-col sm:gap-3 sm:pb-0 sm:text-center"
          >
            {index > 0 && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute -top-6 bottom-1/2 left-6 w-1 -translate-x-1/2 sm:bottom-auto sm:left-auto sm:right-1/2 sm:top-6 sm:h-1 sm:w-full sm:-translate-y-1/2 sm:translate-x-0",
                  done || active ? "bg-emerald-500" : "bg-slate-200"
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full border-2",
                done && "border-emerald-500 bg-emerald-500 text-white",
                active &&
                  "border-[var(--color-primary-500)] bg-[var(--color-primary-50)] text-[var(--color-primary-700)] ring-4 ring-[var(--color-primary-100)]",
                !done && !active && "border-slate-200 bg-slate-50 text-slate-500"
              )}
            >
              {done ? (
                <Check className="size-6" aria-hidden="true" />
              ) : (
                <Icon className="size-5" aria-hidden="true" />
              )}
            </span>
            <span className="text-sm">
              <span
                className={cn(
                  "block",
                  done || active ? "font-semibold text-slate-900" : "text-slate-600"
                )}
              >
                {label}
                {done && <span className="sr-only"> (concluído)</span>}
              </span>
              {active && (
                <span className="block text-xs font-semibold text-[var(--color-primary-700)]">
                  Etapa atual
                </span>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
