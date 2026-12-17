import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/utils";

/** Cartão de informação com ícone e título, usado no detalhe de pedidos e agendamentos. */
export function InfoCard({
  icon: Icon,
  title,
  tone = "blue",
  children,
}: {
  icon: LucideIcon;
  title: string;
  tone?: "blue" | "orange";
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="flex items-center gap-3 text-lg font-bold text-slate-900">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full",
            tone === "blue"
              ? "bg-[var(--color-secondary-50)] text-[var(--color-secondary-700)]"
              : "bg-[var(--color-primary-50)] text-[var(--color-primary-700)]"
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function InfoRows({ rows }: { rows: [label: string, value: string][] }) {
  return (
    <dl className="space-y-2 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex flex-wrap justify-between gap-x-4">
          <dt className="text-slate-600">{label}</dt>
          <dd className="min-w-0 break-words font-semibold text-slate-900">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
