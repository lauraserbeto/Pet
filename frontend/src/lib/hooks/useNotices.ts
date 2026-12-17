import { useMemo, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../contexts/AuthContext";
import { appointmentService, type Appointment } from "../services/appointmentService";
import { orderService, type Order } from "../services/orderService";
import {
  isUnseen,
  partnerNotices,
  partnerPending,
  seenState,
  storeNotices,
  subscribeSeen,
  tutorNotices,
} from "../notices";

/**
 * Uma consulta por minuto: a API limita as chamadas por rede, e várias pessoas
 * no mesmo Wi-Fi dividem esse limite. Aba em segundo plano não consulta.
 */
const INTERVAL = 60_000;
const ORDERS = 10;
const asList = <T>(value: T[] | undefined): T[] => (Array.isArray(value) ? value : []);
const NONE = { until: 0, keys: [] as string[] };

export function useNotices() {
  const { user, token } = useAuth();
  const role = user?.role_id;
  const tutor = role === 5;
  const booking = role === 3 || role === 4;
  const store = role === 2;

  // Mesma chave das telas de agendamento: com elas abertas, não há consulta a mais.
  const appointments = useQuery<Appointment[]>({
    queryKey: ["appointments", user?.id, tutor ? "mine" : "provider"],
    queryFn: tutor ? appointmentService.mine : appointmentService.provider,
    enabled: !!token && (tutor || booking),
    refetchInterval: INTERVAL,
    refetchOnWindowFocus: true,
  });
  const orders = useQuery<Order[]>({
    queryKey: [tutor ? "tutor-orders" : "provider-orders", user?.id, "notices"],
    queryFn: () =>
      tutor
        ? orderService.listMyOrders({ limit: ORDERS })
        : orderService.listProviderOrders({ limit: ORDERS }),
    enabled: !!token && (tutor || store),
    refetchInterval: INTERVAL,
    refetchOnWindowFocus: true,
  });

  const seen = useSyncExternalStore(subscribeSeen, () => (user ? seenState(user.id) : NONE));
  const notices = useMemo(() => {
    if (tutor) return tutorNotices(asList(appointments.data), asList(orders.data));
    if (booking) return partnerNotices(asList(appointments.data));
    return store ? storeNotices(asList(orders.data)) : [];
  }, [tutor, booking, store, appointments.data, orders.data]);
  const unseen = useMemo(() => notices.filter((item) => isUnseen(seen, item)), [notices, seen]);

  return {
    userId: user?.id,
    notices,
    unseen,
    /** Solicitações esperando resposta do hotel ou pet sitter. */
    pending: booking ? partnerPending(asList(appointments.data)).length : 0,
    /** Só compara mudanças depois da primeira resposta de tudo que a conta usa. */
    ready:
      (tutor && appointments.isSuccess && orders.isSuccess) ||
      (booking && appointments.isSuccess) ||
      (store && orders.isSuccess),
  };
}
