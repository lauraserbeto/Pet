import { useEffect, useState } from "react";
import { Link } from "react-router";
import { usePagedList } from "../../../lib/hooks/usePagedList";
import { ListPagination } from "../../../components/dashboard/ListPagination";
import { API_URL, getHeaders } from "../../../lib/api";
import { Button } from "../../../components/ui/button";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import { CheckCircle, XCircle, AlertTriangle, Loader2, Ban, RefreshCcw } from "lucide-react";
import { HamsterLoader } from "../../../components/ui/HamsterLoader";
import { toast } from "sonner";
import {
  FilterSelect,
  ListCard,
  ListCell,
  ListError,
  ListMessage,
  ListRow,
  ListTable,
  SearchField,
  SegmentedFilter,
} from "../../../components/dashboard/ListCard";
import { PageHeader } from "../../../components/dashboard/PageHeader";
import { RoleLabel } from "../../../components/dashboard/RoleLabel";
import { SituationPill } from "../../../components/ui/situation-banner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../../../components/ui/dialog";
import { formatDocument, isValidDocument } from "../../../lib/utils/masks";
import { APPROVED_PROVIDER_STATUSES, PROVIDER_STATUS } from "../../../lib/constants/providerStatus";

interface Partner {
  id: string; // provider id
  user_id: string;
  business_name: string;
  document: string;
  status: string;
  rejection_reason?: string;
  full_name?: string;
  email?: string;
  role_id?: number;
  is_active?: boolean;
}

type TabType = 'PENDENTE' | 'APROVADO' | 'REJEITADO';

const APPROVED_STATUSES = APPROVED_PROVIDER_STATUSES;
const REVIEW_STATUSES: string[] = [PROVIDER_STATUS.PENDING, PROVIDER_STATUS.IN_REVIEW];

// Mensagem real da API (ex.: transição inválida, sitter sem avaliação) em vez
// de um erro genérico (E-11).
async function apiErrorMessage(res: Response, fallback: string) {
  try {
    const body = await res.json();
    return body?.error?.message || body?.message || fallback;
  } catch {
    return fallback;
  }
}
const COLUMNS = [
  { label: "Contato" },
  { label: "Negócio" },
  { label: "Documento" },
  { label: "Tipo" },
  { label: "Ações", right: true },
];

export function Approvals() {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loadingContext, setLoadingContext] = useState(true);
  
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const [activeTab, setActiveTab] = useState<TabType>('PENDENTE');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [processingId, setProcessingId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [accountFilter, setAccountFilter] = useState('all');
  const [deactivatingPartner, setDeactivatingPartner] = useState<Partner | null>(null);

  // Verification step
  useEffect(() => {
    async function verifyAccess() {
      try {
        setLoadingContext(true);
        const userStr = localStorage.getItem("petplus_user");
        if (!userStr) {
          setIsAdmin(false);
          return;
        }

        const user = JSON.parse(userStr);

        if (user && user.role_id === 1) {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      } catch (err) {
        console.error("Error verifying access:", err);
        setIsAdmin(false);
      } finally {
        setLoadingContext(false);
      }
    }

    verifyAccess();
  }, []);

  // Fetch partners
  useEffect(() => {
    if (!isAdmin) return;

    async function fetchPartners() {
      try {
        setLoadingData(true);
        setLoadError(null);
        const res = await fetch(`${API_URL}/providers`, {
          headers: getHeaders()
        });

        if (!res.ok) {
          // A listagem é exclusiva do admin (E-02): sessão expirada ou sem
          // permissão chegam aqui como 401/403 com mensagem da API.
          const body = await res.json().catch(() => null);
          throw new Error(body?.error?.message ?? body?.error ?? "Erro ao carregar parceiros.");
        }
        const data = await res.json();

        setPartners(data);

      } catch (err) {
        console.error('Error fetching partners:', err);
        setLoadError(err instanceof Error ? err.message : "Erro ao carregar parceiros.");
      } finally {
        setLoadingData(false);
      }
    }

    fetchPartners();
  }, [isAdmin, attempt]);

  const [approvingPartner, setApprovingPartner] = useState<(typeof partners)[number] | null>(null);

  const handleApprove = async (providerId: string) => {
    try {
      setProcessingId(providerId);
      
      const res = await fetch(`${API_URL}/providers/${providerId}/status`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({ status: 'APROVADO' })
      });

      if (!res.ok) throw new Error(await apiErrorMessage(res, "Não foi possível aprovar o parceiro."));

      toast.success("Parceiro aprovado com sucesso!");
      setPartners(prev => prev.map(p => p.id === providerId ? { ...p, status: 'APROVADO', rejection_reason: undefined } : p));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível aprovar o parceiro.");
    } finally {
      setProcessingId(null);
    }
  };

  const openRejectModal = (providerId: string) => {
    setRejectingId(providerId);
    setRejectionReason('');
    setIsModalOpen(true);
  };

  const closeRejectModal = () => {
    setIsModalOpen(false);
    setRejectingId(null);
    setRejectionReason('');
  };

  const confirmRejection = async () => {
    const reason = rejectionReason.trim();
    if (!rejectingId || !reason) return;
    try {
      setProcessingId(rejectingId);

      const res = await fetch(`${API_URL}/providers/${rejectingId}/status`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({ status: 'REJEITADO', rejection_reason: reason })
      });

      if (!res.ok) throw new Error(await apiErrorMessage(res, "Não foi possível recusar o parceiro."));

      toast.success("Parceiro recusado com sucesso.");
      setPartners(prev => prev.map(p => p.id === rejectingId ? { ...p, status: 'REJEITADO', rejection_reason: reason } : p));
      closeRejectModal();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível recusar o parceiro.");
    } finally {
      setProcessingId(null);
    }
  };

  // Desativar/reativar suspende a CONTA (is_active), sem e-mail nem fluxo de
  // correção — recusar cadastro é outra ação, com motivo (DEC-G).
  const setPartnerActive = async (partner: Partner, isActive: boolean) => {
    try {
      setProcessingId(partner.id);

      const res = await fetch(`${API_URL}/users/admin/users/${partner.user_id}/active`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({ is_active: isActive })
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message ?? body?.error ?? "Não foi possível alterar a conta do parceiro.");
      }

      toast.success(isActive ? "Conta do parceiro reativada." : "Conta do parceiro desativada.");
      setPartners(prev => prev.map(p => p.id === partner.id ? { ...p, is_active: isActive } : p));
      setDeactivatingPartner(null);
    } catch (err) {
      console.error("Error updating account:", err);
      toast.error(err instanceof Error ? err.message : "Não foi possível alterar a conta do parceiro.");
    } finally {
      setProcessingId(null);
    }
  };

  const filteredPartners = partners.filter(p => {
    if (accountFilter !== 'all' && (p.is_active !== false) !== (accountFilter === 'active')) return false;

    const matchesTab = activeTab === 'APROVADO'
      ? APPROVED_STATUSES.includes(p.status)
      : activeTab === 'PENDENTE'
      ? REVIEW_STATUSES.includes(p.status)
      : p.status === activeTab;
    if (!matchesTab) return false;

    // Role filter
    if (roleFilter !== 'all') {
      if (roleFilter === '2' && p.role_id !== 2) return false;
      if (roleFilter === '3' && p.role_id !== 3) return false;
      if (roleFilter === '4' && p.role_id !== 4) return false;
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const inName = p.full_name?.toLowerCase().includes(query) || p.business_name?.toLowerCase().includes(query);
      const inDoc = p.document?.toLowerCase().includes(query);
      if (!inName && !inDoc) return false;
    }

    return true;
  });
  const paged = usePagedList(filteredPartners, [activeTab, roleFilter, accountFilter, searchQuery].join('|'));

  if (loadingContext) {
    return (
      <div className="flex h-full items-center justify-center min-h-[400px]">
        <HamsterLoader size="sm" message="Carregando aprovações..." />
      </div>
    );
  }

  if (isAdmin === false) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center space-y-4">
        <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center text-red-500 mb-4">
          <AlertTriangle size={32} />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Acesso Negado</h2>
        <p className="text-slate-500 max-w-md">
          Você não tem permissão para acessar esta página. Apenas administradores do sistema podem visualizar a área de aprovações.
        </p>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-6 pb-8">
      <PageHeader
        title="Aprovação de Parceiros"
        description="Analise os cadastros de lojistas, hotéis e pet sitters."
      />

      <ListCard
        title="Lista de parceiros"
        tabs={
          <SegmentedFilter<TabType>
            label="Filtrar cadastros por situação"
            value={activeTab}
            onChange={setActiveTab}
            options={[
              ["PENDENTE", "Para analisar"],
              ["APROVADO", "Aprovados"],
              ["REJEITADO", "Recusados"],
            ]}
          />
        }
        search={
          <SearchField
            label="Buscar parceiros por nome ou documento"
            placeholder="Buscar por nome ou documento"
            value={searchQuery}
            onChange={setSearchQuery}
          />
        }
        filters={
          <>
            <FilterSelect
              label="Filtrar por tipo de parceiro"
              value={roleFilter}
              onChange={setRoleFilter}
              options={[
                ["all", "Todos os tipos"],
                ["2", "Lojista"],
                ["3", "Hotel"],
                ["4", "Pet Sitter"],
              ]}
            />
            <FilterSelect
              label="Filtrar por situação da conta"
              value={accountFilter}
              onChange={setAccountFilter}
              options={[
                ["all", "Todas as contas"],
                ["active", "Contas ativas"],
                ["inactive", "Contas inativas"],
              ]}
            />
          </>
        }
      >
        {loadingData ? (
          <HamsterLoader size="sm" message="Buscando parceiros..." />
        ) : loadError ? (
          <ListError
            title="Não foi possível carregar os parceiros"
            message={loadError}
            onRetry={() => setAttempt((value) => value + 1)}
          />
        ) : filteredPartners.length === 0 ? (
          <ListMessage>
            <CheckCircle className="h-10 w-10 text-[var(--color-secondary-700)]" aria-hidden="true" />
            <h3 className="text-lg font-bold text-slate-900">Nenhum registro encontrado</h3>
            <p className="text-sm">Não há parceiros nesta listagem com os filtros atuais.</p>
          </ListMessage>
        ) : (
          <>
            <ListTable columns={COLUMNS}>
              {paged.items.map((partner) => {
                const isProcessing = processingId === partner.id;

                return (
                  <ListRow key={partner.id}>
                    <ListCell wide>
                      <p className="break-words font-bold text-slate-900">{partner.full_name}</p>
                      <p className="break-words text-xs text-slate-600">{partner.email}</p>
                    </ListCell>
                    <ListCell label="Negócio" wide>
                      <div className="space-y-1">
                        <p className="break-words font-medium text-slate-900">
                          {partner.business_name}
                        </p>
                        {partner.is_active === false && (
                          <SituationPill tone="ended" title="Inativo" icon={Ban} />
                        )}
                        {partner.rejection_reason && activeTab === 'REJEITADO' && (
                          <p className="line-clamp-1 text-xs text-red-700" title={partner.rejection_reason}>
                            Motivo: {partner.rejection_reason}
                          </p>
                        )}
                        {/* EM_REVISAO distinto de cadastro novo (E-11 / AUD-15). */}
                        {partner.status === PROVIDER_STATUS.IN_REVIEW && (
                          <>
                            <SituationPill tone="waiting" title="Reenviado após correção" />
                            {partner.rejection_reason && (
                              <p className="line-clamp-1 text-xs text-slate-600" title={partner.rejection_reason}>
                                Recusa anterior: {partner.rejection_reason}
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    </ListCell>
                    <ListCell label="Documento">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <span>{formatDocument(partner.document)}</span>
                        {!isValidDocument(partner.document) && (
                          <AlertTriangle
                            className="h-3.5 w-3.5 shrink-0 text-amber-600"
                            aria-label="Documento com formato inválido"
                          >
                            <title>Documento com formato inválido</title>
                          </AlertTriangle>
                        )}
                      </span>
                    </ListCell>
                    <ListCell label="Tipo">
                      <RoleLabel roleId={partner.role_id} />
                    </ListCell>
                    <ListCell right wide>
                        <div className="flex flex-wrap items-center justify-end gap-2 max-md:justify-start">
                          {activeTab === 'PENDENTE' && (
                            <>
                              <Button 
                                onClick={() => openRejectModal(partner.id)}
                                variant="outline"
                                size="sm"
                                disabled={isProcessing}
                                className={`text-red-600 hover:text-red-700 hover:bg-red-50 ${isProcessing ? 'cursor-not-allowed opacity-50' : ''}`}
                              >
                                {isProcessing ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <XCircle className="h-4 w-4 mr-1.5" />}
                                Recusar
                              </Button>
                              {/* DEC-D: Pet Sitter é aprovado pela avaliação da candidatura. */}
                              {partner.role_id === 4 ? (
                                <Button asChild size="sm" variant="outline">
                                  <Link to="/dashboard/avaliacoes-sitters">Avaliar candidatura</Link>
                                </Button>
                              ) : (
                                <Button
                                  onClick={() => setApprovingPartner(partner)}
                                  size="sm"
                                  disabled={isProcessing}
                                  className={isProcessing ? 'cursor-not-allowed opacity-50' : ''}
                                >
                                  {isProcessing ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <CheckCircle className="h-4 w-4 mr-1.5" />}
                                  Aprovar
                                </Button>
                              )}
                            </>
                          )}
                          {activeTab === 'APROVADO' && partner.is_active !== false && (
                            <Button
                              onClick={() => setDeactivatingPartner(partner)}
                              variant="outline"
                              size="sm"
                              disabled={isProcessing}
                              className={`text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 ${isProcessing ? 'cursor-not-allowed opacity-50' : ''}`}
                            >
                              {isProcessing ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Ban className="h-4 w-4 mr-1.5" />}
                              Desativar
                            </Button>
                          )}
                          {activeTab === 'APROVADO' && partner.is_active === false && (
                            <Button
                              onClick={() => setPartnerActive(partner, true)}
                              variant="outline"
                              size="sm"
                              disabled={isProcessing}
                              className={`text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 ${isProcessing ? 'cursor-not-allowed opacity-50' : ''}`}
                            >
                              {isProcessing ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <RefreshCcw className="h-4 w-4 mr-1.5" />}
                              Reativar
                            </Button>
                          )}
                          {activeTab === 'REJEITADO' && (
                            <Button 
                              onClick={() => setApprovingPartner(partner)}
                              variant="outline"
                              size="sm"
                              disabled={isProcessing}
                              className={`text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 ${isProcessing ? 'cursor-not-allowed opacity-50' : ''}`}
                            >
                              {isProcessing ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <RefreshCcw className="h-4 w-4 mr-1.5" />}
                              Aprovar Novamente
                            </Button>
                          )}
                        </div>
                    </ListCell>
                  </ListRow>
                );
              })}
            </ListTable>
            <ListPagination {...paged} nouns={['parceiro', 'parceiros']} />
          </>
        )}
      </ListCard>

      {/* Recusa: Dialog acessível (foco preso, Esc, título) — E-34 */}
      <Dialog
        open={isModalOpen}
        onOpenChange={(open) => !open && processingId !== rejectingId && closeRejectModal()}
      >
        <DialogContent className="max-w-[calc(100vw-2rem)] gap-0 overflow-hidden rounded-xl p-0 sm:max-w-md">
          <DialogHeader className="border-b border-slate-100 px-6 py-5 text-left">
            <DialogTitle className="text-lg font-bold text-slate-900">Recusar Parceiro</DialogTitle>
            <DialogDescription className="text-sm text-slate-600">
              Tem certeza que deseja recusar esta solicitação de cadastro?
            </DialogDescription>
          </DialogHeader>

          <div className="p-6">
            {/* Motivo obrigatório: a API exige e o parceiro recebe por e-mail (E-11). */}
            <label htmlFor="rejection-reason" className="mb-1 block text-sm font-medium text-slate-700">
              Motivo da recusa (obrigatório)
            </label>
            <p id="rejection-reason-hint" className="mb-2 text-xs text-slate-600">
              O parceiro recebe este motivo por e-mail e o vê na tela de correção do cadastro.
            </p>
            <textarea
              id="rejection-reason"
              aria-describedby="rejection-reason-hint"
              aria-required="true"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              maxLength={500}
              placeholder="Ex.: documento ilegível — envie uma foto nítida do CNPJ."
              className="h-24 w-full resize-none rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 transition-colors focus:border-[var(--color-primary-500)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-500)]/20"
            ></textarea>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
            <Button
              variant="ghost"
              onClick={closeRejectModal}
              disabled={processingId === rejectingId}
              className="text-slate-600 hover:text-slate-900"
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={confirmRejection}
              disabled={processingId === rejectingId || !rejectionReason.trim()}
            >
              {processingId === rejectingId ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> Processando...</>
              ) : (
                'Confirmar Ação'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Desativação: Dialog acessível — E-34 */}
      <Dialog
        open={!!deactivatingPartner}
        onOpenChange={(open) => !open && processingId !== deactivatingPartner?.id && setDeactivatingPartner(null)}
      >
        <DialogContent className="max-w-[calc(100vw-2rem)] gap-0 overflow-hidden rounded-xl p-0 sm:max-w-md">
          <DialogHeader className="border-b border-slate-100 px-6 py-5 text-left">
            <DialogTitle className="text-lg font-bold text-slate-900">Desativar conta do parceiro</DialogTitle>
            <DialogDescription className="text-sm text-slate-600">
              {deactivatingPartner?.business_name} perde o acesso imediatamente e os produtos e serviços saem da vitrine.
              Nenhum e-mail é enviado, e a conta pode ser reativada depois.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
            <Button
              variant="ghost"
              onClick={() => setDeactivatingPartner(null)}
              disabled={processingId === deactivatingPartner?.id}
              className="text-slate-600 hover:text-slate-900"
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => deactivatingPartner && setPartnerActive(deactivatingPartner, false)}
              disabled={processingId === deactivatingPartner?.id}
            >
              {deactivatingPartner && processingId === deactivatingPartner.id ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> Processando...</>
              ) : (
                'Desativar conta'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!approvingPartner}
        title="Aprovar este parceiro?"
        description={`${approvingPartner?.business_name || approvingPartner?.full_name || "O parceiro"} passa a ter acesso ao painel de parceiro.`}
        confirmLabel="Sim, aprovar"
        cancelLabel="Cancelar"
        onCancel={() => setApprovingPartner(null)}
        onConfirm={() => {
          if (approvingPartner) void handleApprove(approvingPartner.id);
          setApprovingPartner(null);
        }}
      />
    </div>
  );
}

