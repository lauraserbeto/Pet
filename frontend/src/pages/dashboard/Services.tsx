import { useEffect, useState } from "react";
import { CalendarClock, Pencil, Plus, RefreshCw, Search, Settings2, Trash2 } from "lucide-react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";

import { BillingDialog } from "../../components/dashboard/BillingDialog";
import { ListPagination } from "../../components/dashboard/ListPagination";
import { ServiceFormDialog } from "../../components/dashboard/ServiceFormDialog";
import { Button } from "../../components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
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
import { normalizePaymentPolicy, type PaymentPolicy } from "../../lib/constants/paymentPolicy";
import { ApiError } from "../../lib/httpClient";
import { formatMoney } from "../../lib/utils/masks";

/**
 * Serviços do parceiro (SRV-F1 + SRV-F2).
 *
 * A tela mostra a lista; criar e editar abrem o mesmo modal
 * (`ServiceFormDialog`). A unidade de cobrança (diária/hora) vem no
 * `billing_unit` que o backend deriva do papel do parceiro.
 */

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

  const newServiceButton = (
    <Button onClick={() => openForm(null)}>
      <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
      Novo serviço
    </Button>
  );

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-[var(--color-secondary-900)]">Meus Serviços</h2>
          <p className="mt-1 text-slate-600">O que você oferece aos tutores e quanto cobra.</p>
        </div>
        <Button
          variant="outline"
          disabled={paymentPolicy === null}
          onClick={() => setBillingOpen(true)}
        >
          <Settings2 className="mr-2 h-4 w-4" aria-hidden="true" />
          Configuração de cobrança
        </Button>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:px-6">
          <h3 className="text-xl font-extrabold text-[var(--color-secondary-900)]">
            Serviços cadastrados
          </h3>
          {newServiceButton}
        </div>

        {services.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:px-6">
            <label className="flex h-10 flex-1 items-center gap-2 rounded-md border border-slate-200 px-3 focus-within:border-[var(--color-primary-400)] focus-within:ring-2 focus-within:ring-[var(--color-primary-200)]">
              <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <input
                aria-label="Buscar serviço"
                placeholder="Buscar por nome ou descrição"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full min-w-0 bg-transparent text-sm outline-none"
              />
            </label>
            <div className="sm:w-52">
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger aria-label="Filtrar por tipo">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os tipos</SelectItem>
                  {SERVICE_CATEGORIES.map((item) => (
                    <SelectItem key={item} value={item}>
                      {SERVICE_CATEGORY_LABELS[item]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {isLoading ? (
          <HamsterLoader size="sm" message="Carregando seus serviços..." />
        ) : error ? (
          <div role="alert" className="border-t border-slate-200 px-4 py-14 text-center">
            <p className="text-slate-700">
              {error instanceof ApiError ? error.message : "Não foi possível carregar os serviços."}
            </p>
            <Button variant="outline" className="mt-4" onClick={() => refetch()}>
              <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
              Tentar novamente
            </Button>
          </div>
        ) : services.length === 0 ? (
          <div className="flex flex-col items-center border-t border-slate-200 px-4 py-16 text-center">
            <CalendarClock
              className="h-12 w-12 text-[var(--color-primary-500)]"
              aria-hidden="true"
            />
            <p className="mt-4 text-lg font-bold text-[var(--color-secondary-900)]">
              Nenhum serviço cadastrado ainda
            </p>
            <p className="mt-1 max-w-sm text-sm text-slate-600">
              Seu perfil só aparece para os tutores com pelo menos um serviço ativo. Comece pelo
              botão “Novo serviço”.
            </p>
          </div>
        ) : (
          <>
            <div
              className="overflow-x-auto border-t border-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-secondary-600)]"
              tabIndex={0}
              role="region"
              aria-label="Tabela de serviços (role para o lado)"
            >
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-sm text-slate-700">
                    <th scope="col" className="px-6 py-3.5 font-semibold">
                      Serviço
                    </th>
                    <th scope="col" className="px-6 py-3.5 font-semibold">
                      Tipo
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-right font-semibold">
                      Preço
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-right font-semibold">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-14 text-center text-slate-600">
                        Nenhum serviço encontrado com esses filtros.
                      </td>
                    </tr>
                  )}
                  {paged.items.map((service) => (
                    <tr key={service.id} className="transition-colors hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <p className="break-words font-semibold text-slate-900">{service.name}</p>
                        {service.description && (
                          <p className="mt-0.5 line-clamp-1 max-w-md text-sm text-slate-600">
                            {service.description}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="whitespace-nowrap rounded-full bg-[var(--color-secondary-100)] px-2.5 py-1 text-xs font-semibold text-[var(--color-secondary-800)]">
                          {SERVICE_CATEGORY_LABELS[service.category] ?? service.category}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <p className="font-bold text-slate-900">{formatMoney(service.price)}</p>
                        <p className="text-sm text-slate-600">
                          {BILLING_UNIT_LABELS[service.billing_unit] ?? service.billing_unit}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-1">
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
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ListPagination {...paged} nouns={["serviço", "serviços"]} />
          </>
        )}
      </section>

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
