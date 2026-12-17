import { httpClient } from "../httpClient";

export interface SeenState {
  /** Tudo até este instante (ms) já foi visto. */
  until: number;
  /** Vistos um a um, ou resultado de uma ação da própria pessoa. */
  keys: string[];
  /** Ponto de partida automático, ainda sem nada marcado pela pessoa. Só existe no navegador. */
  fresh?: boolean;
}

/** Lê o estado vindo da API ou do navegador; formato inesperado vira null. */
export function parseSeen(value: unknown): SeenState | null {
  if (!value || typeof value !== "object") return null;
  const { until, keys, fresh } = value as Partial<SeenState>;
  if (typeof until !== "number" || !Number.isFinite(until) || !Array.isArray(keys)) return null;
  return {
    until,
    keys: keys.filter((key): key is string => typeof key === "string"),
    ...(fresh === true && { fresh: true }),
  };
}

const PATH = "/users/me/notices-seen";

export const noticesSeenService = {
  get: async () => parseSeen((await httpClient.get<{ seen?: unknown } | null>(PATH))?.seen),
  save: (state: { until: number; keys: string[] }) => httpClient.put(PATH, state),
};
