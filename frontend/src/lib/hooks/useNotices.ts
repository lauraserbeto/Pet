import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../contexts/AuthContext";
import { appointmentService, type Appointment } from "../services/appointmentService";
import { noticesSeenService, type SeenState } from "../services/noticesSeenService";
import { orderService, type Order } from "../services/orderService";
import {
  isUnseen,
  mergeSeen,
  partnerNotices,
  partnerPending,
  seenState,
  setNoticesUser,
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
const NONE: SeenState = { until: 0, keys: [] };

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

  // Ao abrir o site e ao voltar para a aba; não precisa entrar na consulta por minuto.
  const account = useQuery({
    queryKey: ["notices-seen", user?.id],
    queryFn: noticesSeenService.get,
    enabled: !!token && (tutor || booking || store),
    refetchOnWindowFocus: true,
    retry: false,
  });
  const userId = user?.id;
  useEffect(() => {
    setNoticesUser(userId);
  }, [userId]);
  useEffect(() => {
    if (userId && account.isSuccess) mergeSeen(userId, account.data);
  }, [userId, account.isSuccess, account.data]);

  const seen = useSyncExternalStore(subscribeSeen, () => (user ? seenState(user.id) : NONE));
  const notices = useMemo(() => {
    if (tutor) return tutorNotices(asList(appointments.data), asList(orders.data));
    if (booking) return partnerNotices(asList(appointments.data));
    return store ? storeNotices(asList(orders.data)) : [];
  }, [tutor, booking, store, appointments.data, orders.data]);
  // Espera a conta responder: sem isso, um aparelho novo mostraria como novo o que já foi visto.
  const settled = account.isFetched && !(account.isSuccess && seen.fresh);
  const unseen = useMemo(
    () => (settled ? notices.filter((item) => isUnseen(seen, item)) : []),
    [settled, notices, seen]
  );

  return {
    userId,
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
