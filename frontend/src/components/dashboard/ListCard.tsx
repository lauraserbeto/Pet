import type { ReactNode } from "react";
import { AlertCircle, Search } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

/** Cartão das listagens do parceiro: busca e filtros em cima, lista e paginação embaixo. */
export function ListCard({
  title,
  tabs,
  search,
  filters,
  children,
}: {
  /** Nome da lista para leitores de tela; o título da página já aparece na tela. */
  title: string;
  /** Situações da fila, acima da busca. */
  tabs?: ReactNode;
  search: ReactNode;
  filters?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
    >
      <h2 className="sr-only">{title}</h2>
      {tabs && <div className="border-b border-slate-200 p-4">{tabs}</div>}
      <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
        {search}
        {filters && <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">{filters}</div>}
      </div>
      {children}
    </section>
  );
}

export function SearchField({
  id,
  label,
  placeholder,
  value,
  onChange,
  className,
}: {
  id?: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("relative w-full lg:w-96", className)}>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
        aria-hidden="true"
      />
      <Input
        id={id}
        type="search"
        aria-label={label}
        placeholder={placeholder}
        maxLength={100}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="bg-white pl-9"
      />
    </div>
  );
}

/** Troca entre poucas opções que a pessoa usa o tempo todo, como a situação da fila. */
export function SegmentedFilter<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: [value: T, label: string][];
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex w-full rounded-xl sm:w-fit border border-slate-200 bg-white p-1"
    >
      {options.map(([option, text]) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={cn(
            "min-h-9 flex-1 whitespace-nowrap rounded-lg px-2 text-sm font-semibold sm:px-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-secondary-600)]",
            value === option
              ? "bg-[var(--color-primary-500)] text-[var(--color-primary-950)]"
              : "text-slate-700 hover:bg-slate-100"
          )}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

/** Falha ao carregar: nunca pode parecer lista vazia. */
export function ListError({
  title,
  message,
  onRetry,
}: {
  title: string;
  message?: string;
  onRetry: () => void;
}) {
  return (
    <ListMessage alert>
      <AlertCircle className="h-10 w-10 text-red-600" aria-hidden="true" />
      <h3 className="text-lg font-bold text-slate-900">{title}</h3>
      {message && <p className="max-w-md text-sm">{message}</p>}
      <Button className="mt-2" onClick={onRetry}>
        Tentar novamente
      </Button>
    </ListMessage>
  );
}

export function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: [value: string, label: string][];
}) {
  return (
    <div className="w-full sm:w-48">
      <Select value={value} onValueChange={(next) => next && onChange(next)}>
        <SelectTrigger aria-label={label} className="bg-white">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(([option, text]) => (
            <SelectItem key={option} value={option}>
              {text}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/** Tabela no computador; no celular, cada linha vira um cartão com os rótulos. */
export function ListTable({
  columns,
  children,
}: {
  columns: { label: string; right?: boolean }[];
  children: ReactNode;
}) {
  return (
    <div className="md:overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm max-md:block">
        <thead className="max-md:sr-only">
          <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
            {columns.map(({ label, right }) => (
              <th
                key={label}
                scope="col"
                className={cn("px-4 py-3 font-semibold first:pl-6 last:pr-6", right && "text-right")}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 max-md:block">{children}</tbody>
      </table>
    </div>
  );
}

export function ListRow({ children }: { children: ReactNode }) {
  return (
    <tr className="transition-colors hover:bg-slate-50 max-md:grid max-md:grid-cols-2 max-md:gap-3 max-md:p-4">
      {children}
    </tr>
  );
}

export function ListCell({
  label,
  right = false,
  wide = false,
  children,
}: {
  /** Rótulo mostrado no celular; sem ele, o conteúdo fala por si. */
  label?: string;
  right?: boolean;
  /** Ocupa a largura toda no celular. */
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <td
      data-label={label}
      className={cn(
        "px-4 py-3 align-middle text-slate-700 first:pl-6 last:pr-6 max-md:block max-md:min-w-0 max-md:p-0 max-md:first:pl-0 max-md:last:pr-0",
        label &&
          "max-md:before:mb-0.5 max-md:before:block max-md:before:text-xs max-md:before:text-slate-600 max-md:before:content-[attr(data-label)]",
        right && "md:text-right",
        wide && "max-md:col-span-2"
      )}
    >
      {children}
    </td>
  );
}

export function ListMessage({ children, alert = false }: { children: ReactNode; alert?: boolean }) {
  return (
    <div
      role={alert ? "alert" : undefined}
      className="flex min-h-64 flex-col items-center justify-center gap-2 px-4 py-12 text-center text-slate-700"
    >
      {children}
    </div>
  );
}
