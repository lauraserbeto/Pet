import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { toast } from "sonner";
import { useNotices } from "../../lib/hooks/useNotices";
import { isUnseen, markSeen, seenState } from "../../lib/notices";

/** Avisos já conhecidos por conta. Fora do componente para sobreviver à troca entre site e painel. */
const known = new Map<string, Set<string>>();
const MAX_TOASTS = 2;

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
    for (const item of fresh)
      toast(item.title, {
        id: item.key,
        description: item.detail,
        duration: 8000,
        // O padrão da biblioteca é quase preto; aqui segue o botão de apoio do sistema.
        actionButtonStyle: {
          background: "var(--color-primary-50)",
          color: "var(--color-primary-800)",
          border: "1px solid var(--color-primary-200)",
        },
        action: {
          label: "Ver",
          onClick: () => {
            markSeen(userId, item.key);
            void navigate(item.href);
          },
        },
      });
  }, [userId, ready, notices, quiet, navigate]);

  return null;
}
