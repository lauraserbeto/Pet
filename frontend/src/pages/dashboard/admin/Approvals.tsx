import { useEffect, useState } from "react";
import { Link } from "react-router";
import { usePagedList } from "../../../lib/hooks/usePagedList";
import { ListPagination } from "../../../components/dashboard/ListPagination";
import { API_URL, getHeaders } from "../../../lib/api";
import { Button } from "../../../components/ui/button";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import { CheckCircle, XCircle, Store, Bed, MapPin, User, AlertTriangle, Search, Loader2, Ban, RefreshCcw } from "lucide-react";
import { HamsterLoader } from "../../../components/ui/HamsterLoader";
import { toast } from "sonner";
import { Card, CardContent } from "../../../components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select";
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
// Célula da tabela que, abaixo de md, vira um campo do card com o rótulo do data-label.
const MOBILE_CELL =
  "max-md:block max-md:p-0 max-md:before:mb-0.5 max-md:before:block max-md:before:text-xs max-md:before:font-bold max-md:before:uppercase max-md:before:tracking-wider max-md:before:text-slate-500 max-md:before:content-[attr(data-label)]";

export function Approvals() {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loadingContext, setLoadingContext] = useState(true);
  
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loadingData, setLoadingData] = useState(true);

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
        toast.error(err instanceof Error ? err.message : "Erro ao carregar parceiros.");
      } finally {
        setLoadingData(false);
      }
    }

    fetchPartners();
  }, [isAdmin]);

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

  const getRoleIcon = (roleId?: number) => {
    if (roleId === 2) return <Store className="h-4 w-4 mr-1 text-blue-500" />;
    if (roleId === 3) return <Bed className="h-4 w-4 mr-1 text-purple-500" />;
    if (roleId === 4) return <MapPin className="h-4 w-4 mr-1 text-[#F58B05]" />;
    return <User className="h-4 w-4 mr-1 text-slate-500" />;
  };

  const getRoleName = (roleId?: number) => {
    if (roleId === 2) return "Lojista";
    if (roleId === 3) return "Hotel";
    if (roleId === 4) return "Pet Sitter";
    return "Desconhecido";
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
    <div className="space-y-6 pb-8 animate-in fade-in slide-in-from-bottom-2 duration-500 relative">
      <div>
        <h2 className="text-3xl font-bold text-slate-900 font-[family-name:var(--font-display)]">Aprovação de Parceiros</h2>
        <p className="text-slate-500 mt-1">Gerencie os lojistas, hotéis e pet sitters em diferentes status na plataforma.</p>
      </div>

      {/* Tabs */}
      <div role="group" aria-label="Filtrar cadastros por situação" className="flex space-x-1 bg-slate-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('PENDENTE')}
          aria-pressed={activeTab === 'PENDENTE'}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'PENDENTE' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'}`}
        >
          Para analisar
        </button>
        <button
          onClick={() => setActiveTab('APROVADO')}
          aria-pressed={activeTab === 'APROVADO'}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'APROVADO' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'}`}
        >
          Aprovados
        </button>
        <button
          onClick={() => setActiveTab('REJEITADO')}
          aria-pressed={activeTab === 'REJEITADO'}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'REJEITADO' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'}`}
        >
          Recusados
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Buscar por Nome ou Documento..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors"
          />
        </div>
        <div className="w-full sm:w-48">
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-full" aria-label="Filtrar por tipo de parceiro">
              <SelectValue placeholder="Todos os tipos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os tipos</SelectItem>
              <SelectItem value="2">Lojista</SelectItem>
              <SelectItem value="3">Hotel</SelectItem>
              <SelectItem value="4">Pet Sitter</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="w-full sm:w-48">
          <Select value={accountFilter} onValueChange={setAccountFilter}>
            <SelectTrigger className="w-full" aria-label="Filtrar por situação da conta">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as contas</SelectItem>
              <SelectItem value="active">Contas ativas</SelectItem>
              <SelectItem value="inactive">Contas inativas</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loadingData ? (
        <HamsterLoader size="sm" message="Buscando parceiros..." />
      ) : filteredPartners.length === 0 ? (
        <Card className="border-dashed shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <CheckCircle className="h-12 w-12 text-slate-300 mb-4" />
            <h3 className="text-lg font-bold text-slate-900 mb-1">Nenhum registro encontrado</h3>
            <p className="text-slate-500">Não há parceiros nesta listagem com os filtros atuais.</p>
          </CardContent>
        </Card>
      ) : (
        // Abaixo de md cada linha vira um card com rótulos e ações visíveis (auditoria visual G17).
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="md:overflow-x-auto">
            <table className="w-full text-left border-collapse max-md:block">
              <thead className="max-md:sr-only">
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 font-semibold text-sm text-slate-600">Contato</th>
                  <th className="px-6 py-4 font-semibold text-sm text-slate-600">Negócio</th>
                  <th className="px-6 py-4 font-semibold text-sm text-slate-600">Documento</th>
                  <th className="px-6 py-4 font-semibold text-sm text-slate-600">Tipo</th>
                  <th className="px-6 py-4 font-semibold text-sm text-slate-600 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 max-md:block">
                {paged.items.map((partner) => {
                  const isProcessing = processingId === partner.id;

                  return (
                    <tr key={partner.id} className="hover:bg-slate-50/50 transition-colors max-md:block max-md:space-y-3 max-md:p-4">
                      <td data-label="Contato" className={`px-6 py-4 ${MOBILE_CELL}`}>
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900">{partner.full_name}</span>
                          <span className="text-sm text-slate-500">{partner.email}</span>
                        </div>
                      </td>
                      <td data-label="Negócio" className={`px-6 py-4 ${MOBILE_CELL}`}>
                        <span className="font-medium text-slate-800">{partner.business_name}</span>
                        {partner.is_active === false && (
                          <span className="ml-2 inline-flex items-center text-xs font-medium text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
                            Inativo
                          </span>
                        )}
                        {partner.rejection_reason && activeTab === 'REJEITADO' && (
                          <p className="text-xs text-red-700 mt-1 line-clamp-1" title={partner.rejection_reason}>
                            Motivo: {partner.rejection_reason}
                          </p>
                        )}
                        {/* EM_REVISAO distinto de cadastro novo (E-11 / AUD-15). */}
                        {partner.status === PROVIDER_STATUS.IN_REVIEW && (
                          <div className="mt-1 space-y-0.5">
                            <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                              Reenviado após correção
                            </span>
                            {partner.rejection_reason && (
                              <p className="text-xs text-slate-600 line-clamp-1" title={partner.rejection_reason}>
                                Recusa anterior: {partner.rejection_reason}
                              </p>
                            )}
                          </div>
                        )}
                      </td>
                      <td data-label="Documento" className={`px-6 py-4 ${MOBILE_CELL}`}>
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-600 font-mono text-sm">{formatDocument(partner.document)}</span>
                          {!isValidDocument(partner.document) && (
                            <AlertTriangle
                              className="h-3.5 w-3.5 text-amber-500 shrink-0"
                              aria-label="Documento com formato inválido"
                            >
                              <title>Documento com formato inválido</title>
                            </AlertTriangle>
                          )}
                        </div>
                      </td>
                      <td data-label="Tipo" className={`px-6 py-4 ${MOBILE_CELL}`}>
                        <div className="flex items-center text-sm font-medium text-slate-700 bg-slate-100 w-fit px-2.5 py-1 rounded-full">
                          {getRoleIcon(partner.role_id)}
                          {getRoleName(partner.role_id)}
                        </div>
                      </td>
                      <td className="px-6 py-4 max-md:block max-md:p-0 max-md:pt-1">
                        <div className="flex flex-wrap items-center justify-end gap-2 max-md:justify-start">
                          {activeTab === 'PENDENTE' && (
                            <>
                              <Button 
                                onClick={() => openRejectModal(partner.id)}
                                variant="ghost" 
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
                                  className={`bg-emerald-700 hover:bg-emerald-800 text-white ${isProcessing ? 'cursor-not-allowed opacity-50' : ''}`}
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
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <ListPagination {...paged} nouns={['parceiro', 'parceiros']} />
        </div>
      )}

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

