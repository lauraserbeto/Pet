import type { ReactNode } from "react";

/** Topo das telas do painel: título, descrição e ações à direita. */
export function PageHeader({
  title,
  description,
  actions,
  level = 1,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  /** 2 quando a página já tem um título principal antes deste. */
  level?: 1 | 2;
}) {
  const Title = level === 1 ? "h1" : "h2";
  return (
    <header className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
      <div className="min-w-0">
        <Title className="text-3xl font-bold text-slate-900 font-[family-name:var(--font-display)]">
          {title}
        </Title>
        {description && <div className="mt-1 text-slate-600">{description}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
