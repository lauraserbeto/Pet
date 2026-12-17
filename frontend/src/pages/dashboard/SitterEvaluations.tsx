import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Eye, CheckCircle2, XCircle, Clock, Image as ImageIcon, Loader2 } from 'lucide-react';
import { HamsterLoader } from '../../components/ui/HamsterLoader';
import { userService } from '../../lib/services/userService';
import { usePagedList } from '../../lib/hooks/usePagedList';
import { ListPagination } from '../../components/dashboard/ListPagination';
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
} from "../../components/dashboard/ListCard";
import { PageHeader } from "../../components/dashboard/PageHeader";
import { SituationPill } from "../../components/ui/situation-banner";
import { Button } from "../../components/ui/button";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../../components/ui/dialog";

interface SitterEvaluation {
    id: string;
    user_id: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    experience_details: any;
    environment_photos: any;
    quiz_answers: any;
    feedback?: string;
    created_at: string;
    user?: {
        full_name: string;
        email: string;
    };
}

type TabType = 'PENDING' | 'APPROVED' | 'REJECTED';

const COLUMNS = [
    { label: 'Candidato' },
    { label: 'Solicitado em' },
    { label: 'Situação' },
    { label: 'Ações', right: true },
];

export const SitterEvaluations = () => {
    const [evaluations, setEvaluations] = useState<SitterEvaluation[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<TabType>('PENDING');
    const [searchQuery, setSearchQuery] = useState('');
    const [period, setPeriod] = useState('all');
    const [order, setOrder] = useState('newest');

    // Modal states
    const [selectedEval, setSelectedEval] = useState<SitterEvaluation | null>(null);
    const [isRejecting, setIsRejecting] = useState(false);
    const [rejectFeedback, setRejectFeedback] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    useEffect(() => {
        fetchEvaluations();
    }, [activeTab]);

    const fetchEvaluations = async () => {
        try {
            setLoading(true);
            setLoadError(null);
            const data = await userService.getEvaluations(activeTab);
            setEvaluations(data || []);
        } catch (error: any) {
            console.error('Error fetching evaluations:', error);
            setEvaluations([]);
            setLoadError(error.message || 'Erro ao buscar avaliações.');
        } finally {
            setLoading(false);
        }
    };

    const [confirmApproval, setConfirmApproval] = useState(false);

    const handleApprove = async () => {
        if (!selectedEval) return;
        try {
            setIsProcessing(true);

            // Otimismo na UI
            const originalEval = selectedEval;
            setEvaluations(prev => prev.filter(e => e.id !== originalEval.id));

            await userService.reviewEvaluation(originalEval.id, 'APPROVED');

            toast.success('Pet Sitter aprovado com sucesso!');
            closeModal();
            // Recarregar para garantir sincronia se necessário, mas o filtro acima já limpou a lista da aba atual
        } catch (error: any) {
            console.error('Error approving sitter:', error);
            toast.error(error.message || 'Ocorreu um erro ao aprovar.');
            // Reverter otimismo
            fetchEvaluations();
        } finally {
            setIsProcessing(false);
        }
    };

    const handleReject = async () => {
        if (!selectedEval || !rejectFeedback.trim()) {
            toast.error('Por favor, forneça um motivo para a recusa.');
            return;
        }

        try {
            setIsProcessing(true);

            // Otimismo na UI
            const originalEval = selectedEval;
            setEvaluations(prev => prev.filter(e => e.id !== originalEval.id));

            await userService.reviewEvaluation(originalEval.id, 'REJECTED', rejectFeedback);

            toast.success('Pet Sitter rejeitado. Feedback salvo.');
            closeModal();
        } catch (error: any) {
            console.error('Error rejecting sitter:', error);
            toast.error(error.message || 'Ocorreu um erro ao rejeitar.');
            // Reverter otimismo
            fetchEvaluations();
        } finally {
            setIsProcessing(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('pt-BR', {
            day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    const closeModal = () => {
        setSelectedEval(null);
        setIsRejecting(false);
        setRejectFeedback('');
    };

    const filteredEvaluations = evaluations.filter(e => {
        if (period !== 'all' && Date.now() - new Date(e.created_at).getTime() > Number(period) * 86_400_000) return false;
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            e.user?.full_name.toLowerCase().includes(query) ||
            e.user?.email.toLowerCase().includes(query)
        );
    }).sort((a, b) => {
        const diff = new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        return order === 'newest' ? diff : -diff;
    });
    const paged = usePagedList(filteredEvaluations, [activeTab, searchQuery, period, order].join('|'));

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'PENDING':
                return <SituationPill tone="action" title="Para analisar" icon={Clock} />;
            case 'APPROVED':
                return <SituationPill tone="success" title="Aprovado" />;
            case 'REJECTED':
                return <SituationPill tone="ended" title="Recusado" />;
            default:
                return null;
        }
    };

    return (
        <div className="min-w-0 space-y-6 pb-8">
            <PageHeader
                title="Avaliações de Pet Sitters"
                description="Analise as candidaturas de quem quer ser pet sitter."
            />

            <ListCard
                title="Lista de candidaturas"
                tabs={
                    <SegmentedFilter<TabType>
                        label="Filtrar candidaturas por situação"
                        value={activeTab}
                        onChange={setActiveTab}
                        options={[
                            ['PENDING', 'Para analisar'],
                            ['APPROVED', 'Aprovados'],
                            ['REJECTED', 'Recusados'],
                        ]}
                    />
                }
                search={
                    <SearchField
                        label="Buscar candidaturas por nome ou e-mail"
                        placeholder="Buscar por nome ou e-mail"
                        value={searchQuery}
                        onChange={setSearchQuery}
                    />
                }
                filters={
                    <>
                        <FilterSelect
                            label="Filtrar por período da solicitação"
                            value={period}
                            onChange={setPeriod}
                            options={[
                                ['all', 'Todo o período'],
                                ['7', 'Últimos 7 dias'],
                                ['30', 'Últimos 30 dias'],
                                ['90', 'Últimos 90 dias'],
                            ]}
                        />
                        <FilterSelect
                            label="Ordenar solicitações"
                            value={order}
                            onChange={setOrder}
                            options={[
                                ['newest', 'Mais recentes'],
                                ['oldest', 'Mais antigas'],
                            ]}
                        />
                    </>
                }
            >
                {loading ? (
                    <HamsterLoader size="sm" message="Carregando avaliações..." />
                ) : loadError ? (
                    <ListError
                        title="Não foi possível carregar as candidaturas"
                        message={loadError}
                        onRetry={() => void fetchEvaluations()}
                    />
                ) : filteredEvaluations.length === 0 ? (
                    <ListMessage>
                        <Clock className="h-10 w-10 text-[var(--color-secondary-700)]" aria-hidden="true" />
                        <h3 className="text-lg font-bold text-slate-900">Nenhuma avaliação encontrada</h3>
                        <p className="text-sm">Não há candidaturas nesta situação com os filtros atuais.</p>
                    </ListMessage>
                ) : (
                    <>
                        <ListTable columns={COLUMNS}>
                            {paged.items.map((evalItem) => (
                                <ListRow key={evalItem.id}>
                                    <ListCell wide>
                                        <p className="break-words font-bold text-slate-900">{evalItem.user?.full_name || 'Usuário'}</p>
                                        <p className="break-words text-xs text-slate-600">{evalItem.user?.email}</p>
                                    </ListCell>
                                    <ListCell label="Solicitado em">{formatDate(evalItem.created_at)}</ListCell>
                                    <ListCell label="Situação">{getStatusBadge(evalItem.status)}</ListCell>
                                    <ListCell right wide>
                                        <Button
                                            onClick={() => setSelectedEval(evalItem)}
                                            variant={evalItem.status === 'PENDING' ? 'default' : 'soft'}
                                            size="sm"
                                            className="max-md:w-full"
                                        >
                                            <Eye className="w-4 h-4 mr-2" aria-hidden="true" />
                                            {evalItem.status === 'PENDING' ? 'Analisar' : 'Ver candidatura'}
                                        </Button>
                                    </ListCell>
                                </ListRow>
                            ))}
                        </ListTable>
                        <ListPagination {...paged} nouns={['candidatura', 'candidaturas']} />
                    </>
                )}
            </ListCard>

            {/* Modal de Avaliação */}
            {/* Dialog acessível (foco preso, Esc, título) — E-34 */}
            <Dialog open={!!selectedEval} onOpenChange={(open) => !open && !isProcessing && closeModal()}>
                <DialogContent showCloseButton={false} className="flex max-h-[90vh] w-[calc(100vw-2rem)] max-w-4xl flex-col gap-0 overflow-hidden rounded-2xl p-0">
                {selectedEval && (<>
                        
                        {/* Header */}
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div>
                                <DialogTitle className="text-xl font-bold text-slate-900 font-cabinet">
                                    Avaliação: {selectedEval.user?.full_name}
                                </DialogTitle>
                                <div className="flex items-center gap-2 mt-1">
                                    <DialogDescription className="text-sm text-slate-600">{selectedEval.user?.email}</DialogDescription>
                                    {getStatusBadge(selectedEval.status)}
                                </div>
                            </div>
                            <button 
                                onClick={closeModal}
                                aria-label="Fechar avaliação"
                                className="text-slate-500 hover:text-slate-700 transition-colors p-2 rounded-full hover:bg-slate-100"
                            >
                                <XCircle className="w-6 h-6" aria-hidden="true" />
                            </button>
                        </div>

                        {/* Body - Scrollable */}
                        {/* tabIndex: região rolável alcançável pelo teclado (E-34) */}
                        <div className="p-6 overflow-y-auto flex-1 bg-slate-50/30" tabIndex={0} aria-label="Detalhes da candidatura">
                            <div className="space-y-8">
                                
                                {/* 1. Currículo Pet */}
                                <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                    <h4 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                                        <span className="bg-primary-100 text-primary-600 w-6 h-6 rounded-full flex items-center justify-center text-sm mr-2 font-bold">1</span>
                                        Currículo Pet
                                    </h4>
                                    <div className="space-y-4 text-sm text-slate-700">
                                        {(() => {
                                            const resumeStr = typeof selectedEval.experience_details === 'string' 
                                                ? selectedEval.experience_details 
                                                : '{}';
                                            let resume: any = {};
                                            try { resume = JSON.parse(resumeStr); } catch (e) {}
                                            return (
                                                <>
                                                    <div>
                                                        <strong className="block text-slate-900 mb-1 uppercase text-xs tracking-wider">Experiência geral com animais:</strong>
                                                        <p className="bg-slate-50 p-3 rounded-lg text-slate-600 border border-slate-100">
                                                            {resume.experience || 'Não informado'}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <strong className="block text-slate-900 mb-1 uppercase text-xs tracking-wider">Administração de Remédios:</strong>
                                                        <p className="bg-slate-50 p-3 rounded-lg text-slate-600 border border-slate-100">
                                                            {resume.medicines || 'Não informado'}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <strong className="block text-slate-900 mb-1 uppercase text-xs tracking-wider">Experiência com filhotes/idosos:</strong>
                                                        <p className="bg-slate-50 p-3 rounded-lg text-slate-600 border border-slate-100">
                                                            {resume.elderly || 'Não informado'}
                                                        </p>
                                                    </div>
                                                </>
                                            );
                                        })()}
                                    </div>
                                </section>

                                {/* 2. Fotos do Ambiente */}
                                <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                    <h4 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                                        <span className="bg-primary-100 text-primary-600 w-6 h-6 rounded-full flex items-center justify-center text-sm mr-2 font-bold">2</span>
                                        Fotos do Ambiente
                                    </h4>
                                    {/* Fotos reais enviadas na candidatura (RF-010). Antes o painel mostrava um
                                        ícone genérico e o fim da URL/base64, com o aviso "previews simulados". */}
                                    {selectedEval.environment_photos?.length > 0 ? (
                                        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                            {selectedEval.environment_photos.map((photoUrl: string, idx: number, all: string[]) => {
                                                const safe = /^(data:image\/(jpeg|png|webp);base64,|https:\/\/)/i.test(photoUrl);
                                                const label = `Foto ${idx + 1} de ${all.length} do ambiente de ${selectedEval.user?.full_name || 'candidato'}`;
                                                return (
                                                    <li key={idx} className="aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                                                        {safe ? (
                                                            <a href={photoUrl} target="_blank" rel="noreferrer" className="block h-full w-full focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-500)]" aria-label={`${label} (abrir em tamanho original)`}>
                                                                <img src={photoUrl} alt={label} className="h-full w-full object-cover" loading="lazy" />
                                                            </a>
                                                        ) : (
                                                            <div className="flex h-full flex-col items-center justify-center gap-1 p-2 text-center text-xs text-slate-600">
                                                                <ImageIcon size={28} aria-hidden="true" />
                                                                Formato de imagem não suportado
                                                            </div>
                                                        )}
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    ) : (
                                        <p className="text-sm text-slate-600 italic">Nenhuma foto enviada.</p>
                                    )}
                                </section>

                                {/* 3. Respostas do Quiz */}
                                <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                    <h4 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                                        <span className="bg-primary-100 text-primary-600 w-6 h-6 rounded-full flex items-center justify-center text-sm mr-2 font-bold">3</span>
                                        Escola de Heróis (Quiz)
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl">
                                            <p className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">1. Cachorro engasgado</p>
                                            <div className={`text-sm py-2 px-3 rounded-lg font-medium ${
                                                selectedEval.quiz_answers?.q1 === 'B' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
                                            }`}>
                                                Opção {selectedEval.quiz_answers?.q1} {selectedEval.quiz_answers?.q1 === 'B' ? '(Correta)' : '(Incorreta)'}
                                            </div>
                                        </div>
                                        <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl">
                                            <p className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">2. Ansiedade de Separação</p>
                                            <div className={`text-sm py-2 px-3 rounded-lg font-medium ${
                                                selectedEval.quiz_answers?.q2 === 'C' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
                                            }`}>
                                                Opção {selectedEval.quiz_answers?.q2} {selectedEval.quiz_answers?.q2 === 'C' ? '(Correta)' : '(Incorreta)'}
                                            </div>
                                        </div>
                                        <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl">
                                            <p className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">3. Briga entre cães</p>
                                            <div className={`text-sm py-2 px-3 rounded-lg font-medium ${
                                                selectedEval.quiz_answers?.q3 === 'B' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
                                            }`}>
                                                Opção {selectedEval.quiz_answers?.q3} {selectedEval.quiz_answers?.q3 === 'B' ? '(Correta)' : '(Incorreta)'}
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                {/* Feedback Histórico */}
                                {selectedEval.feedback && (
                                    <section className="bg-slate-50 p-6 rounded-xl border border-slate-100 shadow-sm">
                                        <h4 className="text-base font-bold text-slate-800 mb-2">Feedback do Administrador</h4>
                                        <div className="p-4 bg-white rounded-lg border border-slate-200 text-sm text-slate-600 italic">
                                            "{selectedEval.feedback}"
                                        </div>
                                    </section>
                                )}

                                {/* Campo Motivo de Rejeição (Ao agir) */}
                                {isRejecting && (
                                    <section className="bg-red-50 p-6 rounded-xl border border-red-100 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                        <h4 className="text-base font-bold text-red-800 mb-2">Motivo da Recusa (Obrigatório)</h4>
                                        <textarea
                                            className="w-full rounded-lg border-red-200 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 p-3 text-sm text-slate-700 shadow-sm bg-white"
                                            rows={3}
                                            placeholder="Detalhe o motivo para o candidato poder melhorar ou entender a decisão..."
                                            value={rejectFeedback}
                                            onChange={(e) => setRejectFeedback(e.target.value)}
                                        />
                                    </section>
                                )}

                            </div>
                        </div>

                        {/* Footer / Actions */}
                        <div className="px-6 py-4 bg-white border-t border-slate-100 flex justify-end gap-3 rounded-b-2xl">
                            {isProcessing ? (
                                <div className="flex items-center text-primary font-medium px-4">
                                    <Loader2 className="animate-spin h-4 w-4 mr-2" />
                                    Processando...
                                </div>
                            ) : (
                                <>
                                    {selectedEval.status === 'PENDING' ? (
                                        <>
                                            {!isRejecting ? (
                                                <>
                                                    <Button 
                                                        variant="ghost"
                                                        onClick={() => setIsRejecting(true)}
                                                        className="text-red-700 bg-red-50 hover:bg-red-100"
                                                    >
                                                        Recusar Candidato
                                                    </Button>
                                                    <Button 
                                                        onClick={() => setConfirmApproval(true)}
                                                        className="bg-emerald-700 hover:bg-emerald-800 text-white"
                                                    >
                                                        <CheckCircle2 className="w-4 h-4 mr-2" />
                                                        Aprovar Candidato
                                                    </Button>
                                                </>
                                            ) : (
                                                <>
                                                    <Button 
                                                        variant="ghost"
                                                        onClick={() => { setIsRejecting(false); setRejectFeedback(''); }}
                                                    >
                                                        Cancelar
                                                    </Button>
                                                    <Button 
                                                        onClick={handleReject}
                                                        disabled={!rejectFeedback.trim()}
                                                        className="bg-red-600 hover:bg-red-700 text-white"
                                                    >
                                                        <XCircle className="w-4 h-4 mr-2" />
                                                        Confirmar Recusa
                                                    </Button>
                                                </>
                                            )}
                                        </>
                                    ) : (
                                        <Button variant="outline" onClick={closeModal} className="text-slate-600">
                                            Fechar Detalhes
                                        </Button>
                                    )}
                                </>
                            )}
                        </div>
                </>)}
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={confirmApproval}
                title="Aprovar este pet sitter?"
                description={`${selectedEval?.user?.full_name || 'O candidato'} passa a ter acesso ao painel de parceiro.`}
                confirmLabel="Sim, aprovar"
                cancelLabel="Cancelar"
                onCancel={() => setConfirmApproval(false)}
                onConfirm={() => {
                    setConfirmApproval(false);
                    void handleApprove();
                }}
            />
        </div>
    );
};
