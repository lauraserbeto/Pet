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

/** Ajusta o fim ao trocar de serviço: hora vira duração, diária vira saída. */
export function fitEnd(unit: BillingUnit, start: string, end: string): string {
  const hours = hoursBetween(start, end);
  if (unit === "HORA") return hours >= 1 && hours <= MAX_HOURS ? end : addHours(start, 1);
  return splitLocal(end).date > splitLocal(start).date ? end : addHours(start, 24);
}
