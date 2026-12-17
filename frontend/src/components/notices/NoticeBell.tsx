import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Bell, CalendarCheck, CalendarX2, Receipt } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useNotices } from "../../lib/hooks/useNotices";
import { markAllSeen, markSeen, type Notice, type NoticeTone } from "../../lib/notices";
import { cn } from "../../lib/utils";

const TONES: Record<NoticeTone, string> = {
  success: "bg-emerald-50 text-emerald-700",
  info: "bg-sky-50 text-sky-700",
  ended: "bg-slate-100 text-slate-700",
};
const iconOf = (item: Notice) =>
  item.kind === "order" ? Receipt : item.tone === "ended" ? CalendarX2 : CalendarCheck;

/** Sino do tutor. Parceiros veem o contador no menu do painel. */
export function NoticeBell() {
  const { user } = useAuth();
  return user?.role_id === 5 ? <TutorBell /> : null;
}

function TutorBell() {
  const { userId, notices, unseen } = useNotices();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const count = unseen.length;
  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={
          count ? `Avisos, ${count} ${count === 1 ? "novo" : "novos"}` : "Avisos, nenhum novo"
        }
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-700)]"
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {count > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-bold text-white ring-2 ring-white"
          >
            {count}
          </span>
        )}
      </button>
      {open && (
        <section
          aria-label="Avisos"
          className="fixed inset-x-4 top-16 z-50 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96"
        >
          <header className="flex items-center justify-between gap-3 px-4 py-3">
            <h2 className="font-bold text-slate-900">Avisos</h2>
            {count > 0 && (
              <button
                type="button"
                onClick={() => markAllSeen(userId, notices)}
                className="text-sm font-medium text-[var(--color-secondary-700)] hover:underline"
              >
                Marcar como vistos
              </button>
            )}
          </header>
          {notices.length === 0 ? (
            <p className="border-t border-slate-100 px-4 py-8 text-center text-sm text-slate-600">
              Nada por aqui ainda. Avisamos quando um pedido ou agendamento mudar.
            </p>
          ) : (
            <ul className="max-h-[60vh] overflow-y-auto">
              {notices.map((item) => {
                const isNew = unseen.includes(item);
                const Icon = iconOf(item);
                return (
                  <li key={item.key} className="border-t border-slate-100">
                    <Link
                      to={item.href}
                      onClick={() => {
                        markSeen(userId, item.key);
                        setOpen(false);
                      }}
                      className={cn(
                        "flex items-start gap-3 px-4 py-3 hover:bg-slate-50",
                        isNew && "bg-[var(--color-primary-50)] hover:bg-[var(--color-primary-100)]"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                          TONES[item.tone]
                        )}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block text-sm text-slate-900",
                            isNew ? "font-bold" : "font-medium"
                          )}
                        >
                          {item.title}
                          {isNew && <span className="sr-only"> (novo)</span>}
                        </span>
                        <span className="block break-words text-sm text-slate-600">
                          {item.detail}
                        </span>
                        <span className="block text-xs text-slate-600">
                          {formatDistanceToNow(new Date(item.at), { addSuffix: true, locale: ptBR })}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
