import { Button } from "../ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

const PAGE_SIZES = [10, 25, 50];

type Props = {
  page: number;
  pageSize: number;
  total: number;
  /** Nome do que está sendo listado, no singular e no plural. */
  nouns: [string, string];
  busy?: boolean;
  onPage: (page: number) => void;
  onPageSize: (size: number) => void;
};

/** Rodapé de paginação das listagens do painel administrativo. */
export function ListPagination({
  page,
  pageSize,
  total,
  nouns,
  busy = false,
  onPage,
  onPageSize,
}: Props) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);

  return (
    <nav
      aria-label={`Paginação de ${nouns[1]}`}
      className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-6 py-4"
    >
      <p role="status" className="text-sm text-slate-600">
        {first}–{last} de {total} {total === 1 ? nouns[0] : nouns[1]}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Select value={String(pageSize)} onValueChange={(value) => onPageSize(Number(value))}>
          <SelectTrigger className="h-9 w-36" aria-label="Itens por página">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZES.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size} por página
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="sm"
          disabled={busy || page <= 1}
          onClick={() => onPage(page - 1)}
        >
          Anterior
        </Button>
        <span className="px-1 text-sm text-slate-600">
          Página {page} de {totalPages}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={busy || page >= totalPages}
          onClick={() => onPage(page + 1)}
        >
          Próxima
        </Button>
      </div>
    </nav>
  );
}
