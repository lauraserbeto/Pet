import { format } from "date-fns";
import { partnerCanTransition } from "./partnerSchedule";
import type { Appointment } from "./services/appointmentService";
import { formatBRL, type Order } from "./services/orderService";

export type NoticeTone = "success" | "info" | "ended";

/** Um aviso é a situação atual de um item; a chave muda quando o status muda. */
export interface Notice {
  key: string;
  at: string;
  title: string;
  detail: string;
  href: string;
  kind: "appointment" | "order";
  tone: NoticeTone;
}

const MAX_NOTICES = 15;
const valid = (notice: Notice) => Number.isFinite(new Date(notice.at).getTime());
const newestFirst = (a: Notice, b: Notice) => new Date(b.at).getTime() - new Date(a.at).getTime();
const finish = (list: Notice[]) => list.filter(valid).sort(newestFirst).slice(0, MAX_NOTICES);

export const noticeKey = (kind: Notice["kind"], id: string, status: string) =>
  `${kind}:${id}:${status}`;

const appointmentDetail = (item: Appointment) => {
  const start = new Date(item.start_time);
  const when = Number.isFinite(start.getTime()) ? format(start, "dd/MM 'às' HH:mm") : "";
  return [item.service?.name || "Agendamento", when].filter(Boolean).join(", ");
};

const fromAppointment = (
  item: Appointment,
  title: string,
  tone: NoticeTone,
  href: string
): Notice => ({
  key: noticeKey("appointment", item.id, item.status),
  at: item.updated_at ?? item.created_at ?? "",
  title,
  detail: appointmentDetail(item),
  href,
  kind: "appointment",
  tone,
});

const TUTOR_APPOINTMENT: Partial<Record<Appointment["status"], [string, NoticeTone]>> = {
  CONFIRMADO: ["Agendamento confirmado", "success"],
  CONCLUIDO: ["Atendimento concluído", "success"],
  RECUSADO: ["Agendamento recusado", "ended"],
  CANCELADO: ["Agendamento cancelado", "ended"],
};
const TUTOR_ORDER: Record<string, [string, NoticeTone]> = {
  PAGO: ["Pagamento confirmado", "success"],
  PREPARANDO: ["Pedido em preparação", "info"],
  ENVIADO: ["Pedido enviado", "info"],
  CONCLUIDO: ["Pedido concluído", "success"],
  CANCELADO: ["Pedido cancelado", "ended"],
};

const fromOrder = (order: Order, title: string, tone: NoticeTone, href: string): Notice => ({
  key: noticeKey("order", order.id, order.status),
  at: order.updated_at || order.created_at,
  title,
  detail: [order.provider?.business_name, formatBRL(order.total_price)].filter(Boolean).join(", "),
  href,
  kind: "order",
  tone,
});

export function tutorNotices(appointments: Appointment[], orders: Order[]): Notice[] {
  return finish([
    ...appointments.flatMap((item) => {
      const text = TUTOR_APPOINTMENT[item.status];
      return text ? [fromAppointment(item, text[0], text[1], "/tutor/agendamentos")] : [];
    }),
    ...orders.flatMap((order) => {
      const text = TUTOR_ORDER[order.status];
      return text ? [fromOrder(order, text[0], text[1], "/tutor/pedidos")] : [];
    }),
  ]);
}

/** Solicitações que o hotel ou pet sitter ainda pode aceitar ou recusar. */
export function partnerPending(appointments: Appointment[], now = Date.now()): Appointment[] {
  return appointments
    .filter(
      (item) =>
        partnerCanTransition(item, "CONFIRMADO", now) &&
        // Sem pagamento e com horário vencido, não há mais o que atender.
        (item.status === "AGUARDANDO_CONFIRMACAO" || new Date(item.start_time).getTime() > now)
    )
    .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());
}

export function partnerNotices(appointments: Appointment[], now = Date.now()): Notice[] {
  const schedule = "/dashboard/schedule";
  return finish([
    ...partnerPending(appointments, now).map((item) =>
      fromAppointment(item, "Nova solicitação de agendamento", "info", schedule)
    ),
    ...appointments
      .filter((item) => item.status === "CANCELADO")
      .map((item) => fromAppointment(item, "Agendamento cancelado", "ended", schedule)),
  ]);
}

export function storeNotices(orders: Order[]): Notice[] {
  return finish(
    orders
      .filter((order) => order.status === "PAGO")
      .map((order) => fromOrder(order, "Novo pedido pago", "success", "/dashboard/orders"))
  );
}

/* ------------------------------------------------------------------ */
/* O que já foi visto: guardado neste navegador, separado por conta.   */
/* ------------------------------------------------------------------ */

interface SeenState {
  /** Tudo até este instante já foi visto. */
  until: number;
  /** Vistos um a um, ou resultado de uma ação da própria pessoa. */
  keys: string[];
}

const DAY = 86_400_000;
const MAX_KEYS = 100;
const storageKey = (userId: string) => `petplus_notices:${userId}`;
const states = new Map<string, SeenState>();
const listeners = new Set<() => void>();

export function seenState(userId: string): SeenState {
  const cached = states.get(userId);
  if (cached) return cached;
  // Primeiro acesso neste navegador: só o último dia conta como novidade.
  let state: SeenState = { until: Date.now() - DAY, keys: [] };
  let stored = false;
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(storageKey(userId)) || "null");
    if (parsed && typeof parsed === "object") {
      const { until, keys } = parsed as Partial<SeenState>;
      if (typeof until === "number" && Array.isArray(keys)) {
        state = { until, keys: keys.filter((key): key is string => typeof key === "string") };
        stored = true;
      }
    }
  } catch {
    /* Sem armazenamento: vale só enquanto a página estiver aberta. */
  }
  states.set(userId, state);
  if (!stored) persist(userId, state);
  return state;
}

function persist(userId: string, state: SeenState) {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(state));
  } catch {
    /* Idem. */
  }
}

function update(userId: string, state: SeenState) {
  states.set(userId, state);
  persist(userId, state);
  listeners.forEach((listener) => listener());
}

export function subscribeSeen(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function isUnseen(state: SeenState, notice: Notice) {
  return new Date(notice.at).getTime() > state.until && !state.keys.includes(notice.key);
}

/** Marca um aviso como visto. Usado também para não avisar a pessoa do que ela mesma fez. */
export function markSeen(userId: string | undefined, key: string) {
  if (!userId) return;
  const state = seenState(userId);
  if (state.keys.includes(key)) return;
  update(userId, { ...state, keys: [...state.keys, key].slice(-MAX_KEYS) });
}

export function markAllSeen(userId: string | undefined, notices: Notice[]) {
  if (!userId) return;
  const state = seenState(userId);
  const unseen = notices.filter((notice) => isUnseen(state, notice));
  if (!unseen.length) return;
  // Usa a hora do servidor, que pode diferir da deste computador.
  const until = Math.max(state.until, ...unseen.map((notice) => new Date(notice.at).getTime()));
  update(userId, { ...state, until });
}
