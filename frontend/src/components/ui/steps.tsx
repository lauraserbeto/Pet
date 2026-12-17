import { Check } from "lucide-react";
import { cn } from "../../lib/utils";

/** Etapas de um processo. `current` é a etapa em andamento; igual ao total, tudo concluído. */
export function Steps({
  label,
  steps,
  current,
}: {
  label: string;
  steps: string[];
  current: number;
}) {
  return (
    <ol aria-label={label} className="flex items-start">
      {steps.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li
            key={step}
            aria-current={active ? "step" : undefined}
            className="relative flex min-w-0 flex-1 flex-col items-center gap-2 text-center"
          >
            {index > 0 && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2",
                  done || active ? "bg-emerald-500" : "bg-slate-200"
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-8 items-center justify-center rounded-full border-2 text-sm font-bold",
                done && "border-emerald-500 bg-emerald-500 text-white",
                active &&
                  "border-[var(--color-primary-500)] bg-white text-[var(--color-primary-700)]",
                !done && !active && "border-slate-200 bg-white text-slate-500"
              )}
            >
              {done ? <Check className="size-4" aria-hidden="true" /> : index + 1}
            </span>
            <span
              className={cn(
                "text-xs sm:text-sm",
                done || active ? "font-semibold text-slate-800" : "text-slate-600"
              )}
            >
              {step}
              {done && <span className="sr-only"> (concluído)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
