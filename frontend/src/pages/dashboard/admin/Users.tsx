import { useEffect, useState } from "react";
import { AlertTriangle, Ban, Clock, Users as UsersIcon } from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext";
import { userService, type AdminUser } from "../../../lib/services/userService";
import { HamsterLoader } from "../../../components/ui/HamsterLoader";
import { ListPagination } from "../../../components/dashboard/ListPagination";
import {
  FilterSelect,
  ListCard,
  ListCell,
  ListError,
  ListMessage,
  ListRow,
  ListTable,
  SearchField,
} from "../../../components/dashboard/ListCard";
import { PageHeader } from "../../../components/dashboard/PageHeader";
import { RoleLabel } from "../../../components/dashboard/RoleLabel";
import { SituationPill } from "../../../components/ui/situation-banner";
import { formatDocument } from "../../../lib/utils/masks";
import { isApprovedProviderStatus } from "../../../lib/constants/providerStatus";

const COLUMNS = [
  { label: "Usuário" },
  { label: "Perfil" },
  { label: "Negócio" },
  { label: "Situação" },
  { label: "Cadastro" },
];

/** Conta desativada vem antes da aprovação: parceiro aprovado e inativo não acessa o painel. */
function StatusBadge({ user }: { user: AdminUser }) {
  if (user.is_active === false) return <SituationPill tone="ended" title="Inativo" icon={Ban} />;
  if (!user.provider) return <SituationPill tone="success" title="Ativo" />;
  const { status } = user.provider;
  if (isApprovedProviderStatus(status)) return <SituationPill tone="success" title="Aprovado" />;
  if (status === "REJEITADO") return <SituationPill tone="ended" title="Recusado" />;
  return <SituationPill tone="action" title="Para analisar" icon={Clock} />;
}

export function Users() {
  const { user: currentUser, isLoading: authLoading } = useAuth();
  const isAdmin = currentUser?.role_id === 1;

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);

  // Evita uma requisição por tecla digitada.
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = search.trim();
      if (next === debouncedSearch) return;
      setDebouncedSearch(next);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search, debouncedSearch]);

  useEffect(() => {
    if (!isAdmin) return;

    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        setLoadError(false);
        const data = await userService.listUsers({
          page,
          limit: pageSize,
          ...(roleFilter !== "all" ? { role_id: Number(roleFilter) } : {}),
          ...(debouncedSearch ? { q: debouncedSearch } : {}),
        });
        if (!cancelled) {
          setUsers(data.users);
          setTotal(data.total);
        }
      } catch (err) {
        console.error("Erro ao carregar usuários:", err);
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, roleFilter, debouncedSearch, page, pageSize, attempt]);

  if (authLoading) {
    return (
      <div className="flex h-full items-center justify-center min-h-[400px]">
        <HamsterLoader size="sm" message="Carregando..." />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center space-y-4">
        <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center text-red-500 mb-4">
          <AlertTriangle size={32} />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Acesso Negado</h2>
        <p className="text-slate-500 max-w-md">
          Apenas administradores do sistema podem visualizar a listagem de usuários.
        </p>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-6 pb-8">
      <PageHeader
        title="Usuários"
        description="Tutores, parceiros e administradores cadastrados na plataforma."
      />

      <ListCard
        title="Lista de usuários"
        search={
          <SearchField
            label="Buscar usuários por nome ou e-mail"
            placeholder="Buscar por nome ou e-mail"
            value={search}
            onChange={setSearch}
          />
        }
        filters={
          <FilterSelect
            label="Filtrar por perfil"
            value={roleFilter}
            onChange={(value) => {
              setRoleFilter(value);
              setPage(1);
            }}
            options={[
              ["all", "Todos os perfis"],
              ["1", "Admin"],
              ["2", "Lojista"],
              ["3", "Hotel"],
              ["4", "Pet Sitter"],
              ["5", "Tutor"],
            ]}
          />
        }
      >
        {loading ? (
          <HamsterLoader size="sm" message="Buscando usuários..." />
        ) : loadError ? (
          <ListError
            title="Não foi possível carregar os usuários"
            message="Verifique sua conexão e tente novamente."
            onRetry={() => setAttempt((value) => value + 1)}
          />
        ) : users.length === 0 ? (
          <ListMessage>
            <UsersIcon className="h-10 w-10 text-[var(--color-secondary-700)]" aria-hidden="true" />
            <h3 className="text-lg font-bold text-slate-900">Nenhum usuário encontrado</h3>
            <p className="text-sm">Não há usuários com os filtros atuais.</p>
          </ListMessage>
        ) : (
          <>
            <ListTable columns={COLUMNS}>
              {users.map((u) => (
                <ListRow key={u.id}>
                  <ListCell wide>
                    <p className="break-words font-bold text-slate-900">{u.full_name}</p>
                    <p className="break-words text-xs text-slate-600">{u.email}</p>
                  </ListCell>
                  <ListCell label="Perfil">
                    <RoleLabel roleId={u.role_id} />
                  </ListCell>
                  <ListCell label="Negócio">
                    {u.provider ? (
                      <>
                        <p className="break-words font-medium text-slate-900">
                          {u.provider.business_name}
                        </p>
                        <p className="text-xs text-slate-600">
                          {formatDocument(u.provider.document)}
                        </p>
                      </>
                    ) : (
                      "-"
                    )}
                  </ListCell>
                  <ListCell label="Situação">
                    <StatusBadge user={u} />
                  </ListCell>
                  <ListCell label="Cadastro">
                    {new Date(u.created_at).toLocaleDateString("pt-BR")}
                  </ListCell>
                </ListRow>
              ))}
            </ListTable>
            <ListPagination
              page={page}
              pageSize={pageSize}
              total={total}
              nouns={["usuário", "usuários"]}
              onPage={setPage}
              onPageSize={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          </>
        )}
      </ListCard>
    </div>
  );
}
