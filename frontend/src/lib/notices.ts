import { format } from "date-fns";
import { partnerCanTransition } from "./partnerSchedule";
import type { Appointment } from "./services/appointmentService";
import { noticesSeenService, parseSeen, type SeenState } from "./services/noticesSeenService";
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
      return text ? [fromAppointment(item, text[0], text[1], `/tutor/agendamentos/${item.id}`)] : [];
    }),
    ...orders.flatMap((order) => {
      const text = TUTOR_ORDER[order.status];
      return text ? [fromOrder(order, text[0], text[1], `/tutor/pedidos/${order.id}`)] : [];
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
/* O que já foi visto: salvo na conta, com cópia neste navegador para   */
/* responder na hora e continuar valendo se a API falhar.               */
/* ------------------------------------------------------------------ */

const DAY = 86_400_000;
const MAX_KEYS = 100;
const PUSH_DELAY = 1_000;
const storageKey = (userId: string) => `petplus_notices:${userId}`;
const states = new Map<string, SeenState>();
const listeners = new Set<() => void>();
let activeUser: string | undefined;
let pushTimer: ReturnType<typeof setTimeout> | undefined;

export function seenState(userId: string): SeenState {
  const cached = states.get(userId);
  if (cached) return cached;
  let state: SeenState | null = null;
  try {
    state = parseSeen(JSON.parse(localStorage.getItem(storageKey(userId)) || "null"));
  } catch {
    /* Sem armazenamento: vale a cópia da conta. */
  }
  // Primeiro acesso: só o último dia conta como novidade.
  if (!state) {
    state = { until: Date.now() - DAY, keys: [], fresh: true };
    persist(userId, state);
  }
  states.set(userId, state);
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

/** Conta em uso: um envio agendado nunca sai com a sessão de outra pessoa. */
export function setNoticesUser(userId: string | undefined) {
  activeUser = userId;
}

/** Envia de uma vez as marcações próximas. Falha fica na cópia local e vai no próximo envio. */
function schedulePush(userId: string) {
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    if (activeUser !== userId) return;
    const { until, keys } = seenState(userId);
    void noticesSeenService.save({ until: Math.round(until), keys }).catch(() => undefined);
  }, PUSH_DELAY);
}

/** Junta o que a conta já viu em outros aparelhos e devolve a ela o que só existe aqui. */
export function mergeSeen(userId: string, remote: SeenState | null) {
  const local = seenState(userId);
  if (!remote) {
    if (local.fresh) update(userId, { until: local.until, keys: local.keys });
    schedulePush(userId);
    return;
  }
  // O ponto de partida automático não pode esconder o que a conta ainda não viu.
  const until = local.fresh ? remote.until : Math.max(local.until, remote.until);
  const keys = [...new Set([...remote.keys, ...local.keys])].slice(-MAX_KEYS);
  const changed =
    !!local.fresh || until !== local.until || keys.join() !== local.keys.join();
  if (changed) update(userId, { until, keys });
  if (until > remote.until || keys.some((key) => !remote.keys.includes(key))) schedulePush(userId);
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
  update(userId, { until: state.until, keys: [...state.keys, key].slice(-MAX_KEYS) });
  schedulePush(userId);
}

export function markAllSeen(userId: string | undefined, notices: Notice[]) {
  if (!userId) return;
  const state = seenState(userId);
  const unseen = notices.filter((notice) => isUnseen(state, notice));
  if (!unseen.length) return;
  // Usa a hora do servidor, que pode diferir da deste computador.
  const until = Math.max(state.until, ...unseen.map((notice) => new Date(notice.at).getTime()));
  update(userId, { until, keys: state.keys });
  schedulePush(userId);
}
