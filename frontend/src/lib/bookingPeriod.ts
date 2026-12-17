import type { BillingUnit } from "./services/serviceService";

/** Limite de horas por agendamento, o mesmo da API. */
export const MAX_HOURS = 12;
const HOUR = 3_600_000;
const pad = (value: number) => String(value).padStart(2, "0");

/** Data local no formato dos campos: "2026-12-17T10:00". */
export const toLocal = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;

/** Separa data e hora; uma das partes pode faltar enquanto a pessoa edita. */
export const splitLocal = (value: string) => {
  const [date = "", time = ""] = value.split("T");
  return { date, time };
};

export function addHours(start: string, hours: number): string {
  const { date, time } = splitLocal(start);
  const value = new Date(start);
  if (!date || !time || !Number.isFinite(value.getTime())) return "";
  value.setTime(value.getTime() + hours * HOUR);
  return toLocal(value);
}

export const hoursBetween = (start: string, end: string) =>
  Math.ceil((new Date(end).getTime() - new Date(start).getTime()) / HOUR);

/** Amanhã às 9h: ponto de partida que a pessoa ajusta. */
export function defaultPeriod() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(9, 0, 0, 0);
  const start = toLocal(date);
  return { start, end: addHours(start, 1) };
}

/** Saída no mesmo dia da entrada: oito horas depois, sem passar da meia-noite. */
export function sameDayEnd(start: string): string {
  const end = addHours(start, 8);
  const { date } = splitLocal(start);
  return !end || splitLocal(end).date === date ? end : `${date}T23:59`;
}

/** Ponto de partida do fim: creche é no mesmo dia; hospedagem, no dia seguinte. */
export function defaultEnd(unit: BillingUnit, start: string, category?: string): string {
  if (unit === "HORA") return addHours(start, 1);
  return category === "DAYCARE" ? sameDayEnd(start) : addHours(start, 24);
}

/** Ajusta o fim ao trocar de serviço: hora vira duração, diária vira saída. */
export function fitEnd(unit: BillingUnit, start: string, end: string, category?: string): string {
  const hours = hoursBetween(start, end);
  const fits =
    unit === "HORA"
      ? hours >= 1 && hours <= MAX_HOURS
      : splitLocal(end).date > splitLocal(start).date;
  return fits ? end : defaultEnd(unit, start, category);
}

/** Nova data de saída. Na mesma data da entrada, o horário precisa ser depois dela. */
export function moveEnd(start: string, end: string, date: string): string {
  const next = `${date}T${splitLocal(end).time}`;
  return date && date === splitLocal(start).date && next <= start ? sameDayEnd(start) : next;
}

/** Fim depois de mudar a entrada: segue no mesmo dia, ou no dia seguinte se ficou para trás. */
export function moveStart(start: string, end: string, next: string): string {
  const from = splitLocal(start);
  const to = splitLocal(end);
  const entry = splitLocal(next);
  if (!entry.date || !entry.time) return end;
  if (from.date === to.date) {
    const value = `${entry.date}T${to.time}`;
    return value > next ? value : sameDayEnd(next);
  }
  // Horários iguais continuam iguais; diferentes foram escolhidos pela pessoa.
  const time = from.time === to.time ? entry.time : to.time;
  const date =
    to.date > entry.date ? to.date : splitLocal(addHours(`${entry.date}T12:00`, 24)).date;
  return `${date}T${time}`;
}
