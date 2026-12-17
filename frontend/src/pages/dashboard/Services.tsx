import { useEffect, useState } from "react";
import {
  CalendarClock,
  ClipboardList,
  Pencil,
  Plus,
  RefreshCw,
  Settings2,
  Tags,
  Trash2,
  Wallet,
} from "lucide-react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";

import { BillingDialog } from "../../components/dashboard/BillingDialog";
import {
  FilterSelect,
  ListCard,
  ListCell,
  ListMessage,
  ListRow,
  ListTable,
  SearchField,
} from "../../components/dashboard/ListCard";
import { ListPagination } from "../../components/dashboard/ListPagination";
import { PageHeader } from "../../components/dashboard/PageHeader";
import { StatCard } from "../../components/dashboard/StatCard";
import { ServiceFormDialog } from "../../components/dashboard/ServiceFormDialog";
import { Button } from "../../components/ui/button";
import { HamsterLoader } from "../../components/ui/HamsterLoader";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { usePagedList } from "../../lib/hooks/usePagedList";
import { useServices } from "../../lib/hooks/useServices";
import {
  BILLING_UNIT_LABELS,
  SERVICE_CATEGORIES,
  SERVICE_CATEGORY_LABELS,
  type Service,
  type ServiceInput,
} from "../../lib/services/serviceService";
import { providerService } from "../../lib/services/providerService";
import {
  normalizePaymentPolicy,
  PAYMENT_POLICY,
  type PaymentPolicy,
} from "../../lib/constants/paymentPolicy";
import { ApiError } from "../../lib/httpClient";
import { formatMoney } from "../../lib/utils/masks";

/**
 * Serviços do parceiro (SRV-F1 + SRV-F2).
 *
 * A tela mostra a lista; criar e editar abrem o mesmo modal
 * (`ServiceFormDialog`). A unidade de cobrança (diária/hora) vem no
 * `billing_unit` que o backend deriva do papel do parceiro.
 */

const COLUMNS = [
  { label: "Serviço" },
  { label: "Tipo" },
  { label: "Preço", right: true },
  { label: "Ações", right: true },
];

export function Services() {
  const {
    services,
    isLoading,
    error,
    refetch,
    createService,
    isCreating,
    updateService,
    isUpdating,
    removeService,
    isRemoving,
  } = useServices();

  const [paymentPolicy, setPaymentPolicy] = useState<PaymentPolicy | null>(null);
  const [isSavingPolicy, setIsSavingPolicy] = useState(false);
  const [billingOpen, setBillingOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [serviceToDelete, setServiceToDelete] = useState<Service | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  useEffect(() => {
    providerService
      .fetchMe()
      .then((provider) => setPaymentPolicy(normalizePaymentPolicy(provider?.payment_policy)))
      .catch(() => setPaymentPolicy(null));
  }, []);

  const term = search.trim().toLocaleLowerCase("pt-BR");
  const filtered = services.filter(
    (service) =>
      (category === "all" || service.category === category) &&
      `${service.name} ${service.description ?? ""}`.toLocaleLowerCase("pt-BR").includes(term)
  );
  const paged = usePagedList(filtered, `${term}|${category}`);

  const openForm = (service: Service | null) => {
    setEditing(service);
    setFormOpen(true);
  };

  // O aviso "falta um serviço ativo" chega aqui com ?novo=1 e já abre o cadastro.
  const [searchParams, setSearchParams] = useSearchParams();
  const openNew = searchParams.get("novo") === "1";
  useEffect(() => {
    if (!openNew) return;
    setEditing(null);
    setFormOpen(true);
    setSearchParams({}, { replace: true });
  }, [openNew, setSearchParams]);

  const save = (payload: ServiceInput) =>
    editing ? updateService({ id: editing.id, payload }) : createService(payload);

  const confirmarExclusao = async () => {
    if (!serviceToDelete) return;
    const { id, name } = serviceToDelete;
    try {
      await removeService(id);
      toast.success(`"${name}" foi excluído.`);
      setServiceToDelete(null);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Não foi possível excluir o serviço.");
    }
  };

  const savePolicy = async (policy: PaymentPolicy) => {
    setIsSavingPolicy(true);
    try {
      await providerService.updateMe({ payment_policy: policy });
      setPaymentPolicy(policy);
      setBillingOpen(false);
      toast.success("Configuração de cobrança salva.");
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Não foi possível salvar a configuração de cobrança."
      );
    } finally {
      setIsSavingPolicy(false);
    }
  };

  return (
    <div className="min-w-0 space-y-6 pb-8">
      <PageHeader
        title="Meus Serviços"
        description="O que você oferece aos tutores e quanto cobra."
        actions={
          <>
            <Button
              variant="outline"
              disabled={paymentPolicy === null}
              onClick={() => setBillingOpen(true)}
            >
              <Settings2 className="mr-2 h-4 w-4" aria-hidden="true" />
              Configuração de cobrança
            </Button>
            <Button onClick={() => openForm(null)}>
              <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
              Novo serviço
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total de serviços"
          value={isLoading || error ? "—" : services.length}
          icon={ClipboardList}
          tone="action"
          hint="Cadastrados por você."
        />
        <StatCard
          title="Tipos oferecidos"
          value={isLoading || error ? "—" : new Set(services.map((item) => item.category)).size}
          icon={Tags}
          hint="Com pelo menos um serviço."
        />
        <StatCard
          title="Forma de cobrança"
          value={
            paymentPolicy === null
              ? "—"
              : paymentPolicy === PAYMENT_POLICY.PREPAID
                ? "Antecipada"
                : "Presencial"
          }
          icon={Wallet}
          hint="Vale para as novas solicitações."
        />
      </div>

      <ListCard
        title="Lista de serviços"
        search={
          <SearchField
            label="Buscar serviço"
            placeholder="Buscar por nome ou descrição"
            value={search}
            onChange={setSearch}
          />
        }
        filters={
          <FilterSelect
            label="Filtrar por tipo"
            value={category}
            onChange={setCategory}
            options={[
              ["all", "Todos os tipos"],
              ...SERVICE_CATEGORIES.map((item): [string, string] => [
                item,
                SERVICE_CATEGORY_LABELS[item],
              ]),
            ]}
          />
        }
      >
        {isLoading ? (
          <HamsterLoader size="sm" message="Carregando seus serviços..." />
        ) : error ? (
          <ListMessage alert>
            <p>
              {error instanceof ApiError ? error.message : "Não foi possível carregar os serviços."}
            </p>
            <Button variant="outline" className="mt-2" onClick={() => refetch()}>
              <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
              Tentar novamente
            </Button>
          </ListMessage>
        ) : services.length === 0 ? (
          <ListMessage>
            <CalendarClock
              className="h-10 w-10 text-[var(--color-primary-500)]"
              aria-hidden="true"
            />
            <p className="text-lg font-bold text-slate-900">Nenhum serviço cadastrado ainda</p>
            <p className="max-w-sm text-sm">
              Seu perfil só aparece para os tutores com pelo menos um serviço ativo. Comece pelo
              botão “Novo serviço”.
            </p>
          </ListMessage>
        ) : filtered.length === 0 ? (
          <ListMessage>
            <p>Nenhum serviço encontrado com esses filtros.</p>
            <Button
              variant="outline"
              className="mt-2"
              onClick={() => {
                setSearch("");
                setCategory("all");
              }}
            >
              Limpar busca e filtros
            </Button>
          </ListMessage>
        ) : (
          <>
            <ListTable columns={COLUMNS}>
              {paged.items.map((service) => (
                <ListRow key={service.id}>
                  <ListCell wide>
                    <p className="break-words font-bold text-slate-900">{service.name}</p>
                    {service.description && (
                      <p className="line-clamp-1 max-w-md text-xs text-slate-600">
                        {service.description}
                      </p>
                    )}
                  </ListCell>
                  <ListCell label="Tipo">
                    {SERVICE_CATEGORY_LABELS[service.category] ?? service.category}
                  </ListCell>
                  <ListCell label="Preço" right>
                    <p className="whitespace-nowrap font-bold text-slate-900">
                      {formatMoney(service.price)}
                    </p>
                    <p className="text-xs text-slate-600">
                      {BILLING_UNIT_LABELS[service.billing_unit] ?? service.billing_unit}
                    </p>
                  </ListCell>
                  <ListCell right wide>
                    <div className="flex gap-1 md:justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        title={`Editar ${service.name}`}
                        aria-label={`Editar ${service.name}`}
                        onClick={() => openForm(service)}
                        className="text-slate-600 hover:bg-[var(--color-secondary-50)] hover:text-[var(--color-secondary-700)]"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        title={`Excluir ${service.name}`}
                        aria-label={`Excluir ${service.name}`}
                        onClick={() => setServiceToDelete(service)}
                        className="text-slate-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </ListCell>
                </ListRow>
              ))}
            </ListTable>
            <ListPagination {...paged} nouns={["serviço", "serviços"]} />
          </>
        )}
      </ListCard>

      {paymentPolicy && (
        <BillingDialog
          open={billingOpen}
          policy={paymentPolicy}
          saving={isSavingPolicy}
          onOpenChange={setBillingOpen}
          onSave={savePolicy}
        />
      )}

      <ServiceFormDialog
        open={formOpen}
        service={editing}
        saving={isCreating || isUpdating}
        onOpenChange={setFormOpen}
        onSave={save}
      />

      {/* Confirmação de exclusão — mesmo padrão adotado na PRD-1 para produtos. */}
      <Dialog
        open={serviceToDelete !== null}
        onOpenChange={(open) => {
          if (!open && !isRemoving) setServiceToDelete(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Excluir serviço</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir <strong>{serviceToDelete?.name}</strong>? Esta ação não
              pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setServiceToDelete(null)}
              disabled={isRemoving}
            >
              Cancelar
            </Button>
            <Button variant="destructive" onClick={confirmarExclusao} disabled={isRemoving}>
              {isRemoving ? "Excluindo..." : "Excluir serviço"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
