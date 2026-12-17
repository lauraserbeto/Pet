import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { Bell, CheckCircle2, XCircle, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { useNotices } from "../../lib/hooks/useNotices";
import { isUnseen, markSeen, seenState, type Notice } from "../../lib/notices";

/** Avisos já conhecidos por conta. Fora do componente para sobreviver à troca entre site e painel. */
const known = new Map<string, Set<string>>();
const MAX_TOASTS = 2;

/** Mesmas cores das faixas de situação; branco sumiria no fundo claro do site. */
const TONES: Record<
  Notice["tone"],
  { icon: LucideIcon; background: string; borderColor: string; color: string }
> = {
  success: {
    icon: CheckCircle2,
    background: "var(--color-emerald-100)",
    borderColor: "var(--color-emerald-300)",
    color: "var(--color-emerald-900)",
  },
  info: {
    icon: Bell,
    background: "var(--color-secondary-100)",
    borderColor: "var(--color-secondary-300)",
    color: "var(--color-secondary-900)",
  },
  ended: {
    icon: XCircle,
    background: "var(--color-slate-200)",
    borderColor: "var(--color-slate-300)",
    color: "var(--color-slate-800)",
  },
};

/** Mostra um aviso no canto quando algo muda com o site aberto. */
export function NoticeWatcher() {
  const { userId, notices, ready } = useNotices();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  // As telas de compra já mostram a confirmação do pagamento.
  const quiet = pathname.startsWith("/checkout");

  useEffect(() => {
    if (!userId || !ready) return;
    const previous = known.get(userId);
    const keys = new Set(notices.map((item) => item.key));
    known.set(userId, new Set([...(previous ?? []), ...keys]));
    // Na primeira leitura não houve mudança: o contador já mostra o que é novo.
    if (!previous || quiet) return;

    const state = seenState(userId);
    const fresh = notices.filter((item) => !previous.has(item.key) && isUnseen(state, item));
    if (fresh.length > MAX_TOASTS) {
      toast.info(`Você tem ${fresh.length} avisos novos.`, { id: "notices" });
      return;
    }
    for (const item of fresh) {
      const { icon: Icon, ...colors } = TONES[item.tone];
      toast(item.title, {
        id: item.key,
        description: item.detail,
        duration: 8000,
        icon: <Icon className="size-5" aria-hidden="true" />,
        style: colors,
        // A cor da biblioteca para a descrição é fixa; aqui ela acompanha o aviso.
        descriptionClassName: "!text-inherit",
        // O padrão da biblioteca é quase preto; aqui segue o botão principal do sistema.
        actionButtonStyle: {
          background: "var(--color-primary-500)",
          color: "var(--color-primary-950)",
          fontWeight: 700,
        },
        action: {
          label: "Ver",
          onClick: () => {
            markSeen(userId, item.key);
            void navigate(item.href);
          },
        },
      });
    }
  }, [userId, ready, notices, quiet, navigate]);

  return null;
}
