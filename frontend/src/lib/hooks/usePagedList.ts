import { useEffect, useState } from "react";

/**
 * Paginação no navegador, para listas que a API devolve inteiras.
 * `resetKey` junta os filtros da tela: quando muda, a lista volta à página 1.
 */
export function usePagedList<T>(items: T[], resetKey: string) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => setPage(1), [resetKey, pageSize]);

  // Aprovar ou recusar tira itens da aba: a página pode deixar de existir.
  const lastPage = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(page, lastPage);

  return {
    items: items.slice((current - 1) * pageSize, current * pageSize),
    page: current,
    pageSize,
    total: items.length,
    onPage: setPage,
    onPageSize: setPageSize,
  };
}
