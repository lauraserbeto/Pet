import { z } from "zod";

/** Rascunho da reserva, guardado na aba enquanto ela estiver aberta. */
const draftSchema = z.object({
  service: z.string(),
  pet: z.string(),
  start: z.string(),
  end: z.string(),
  notes: z.string(),
  uncertain: z.boolean(),
  createdId: z.string(),
});
export type BookingDraft = z.infer<typeof draftSchema>;

export const EMPTY_DRAFT: BookingDraft = {
  service: "",
  pet: "",
  start: "",
  end: "",
  notes: "",
  uncertain: false,
  createdId: "",
};

export const bookingDraftKey = (userId: string, providerId: string) =>
  `petplus_booking:${userId}:${providerId}`;

export function readDraft(key: string): BookingDraft {
  try {
    const parsed = draftSchema.safeParse(JSON.parse(sessionStorage.getItem(key) || "null"));
    return parsed.success ? parsed.data : EMPTY_DRAFT;
  } catch {
    return EMPTY_DRAFT;
  }
}

/** Escolha feita na página do hotel ou do pet sitter, levada pela URL (sobrevive ao login). */
export type BookingChoice = { service: string; start: string; end: string };

const LOCAL_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

export function bookingUrl(providerId: string, choice?: BookingChoice) {
  const path = `/tutor/agendar/${providerId}`;
  if (!choice) return path;
  const params = new URLSearchParams({
    servico: choice.service,
    inicio: choice.start,
    fim: choice.end,
  });
  return `${path}?${params}`;
}

export function readChoice(params: URLSearchParams): BookingChoice | null {
  const service = params.get("servico") ?? "";
  const start = params.get("inicio") ?? "";
  const end = params.get("fim") ?? "";
  return service && LOCAL_DATE_TIME.test(start) && LOCAL_DATE_TIME.test(end)
    ? { service, start, end }
    : null;
}

/**
 * Junta a escolha ao rascunho sem perder pet e observações. Envio incerto nunca
 * é sobrescrito: a pessoa ainda precisa conferir se a reserva foi criada.
 */
export function mergeChoice(draft: BookingDraft, choice: BookingChoice | null): BookingDraft {
  if (!choice || draft.uncertain) return draft;
  return { ...(draft.createdId ? EMPTY_DRAFT : draft), ...choice };
}
