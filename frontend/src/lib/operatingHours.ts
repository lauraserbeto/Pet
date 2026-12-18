type Hour = { open?: boolean; closed?: boolean; start?: string; end?: string };

// A API guarda os dias sem ordem; cadastros antigos usam o nome em português.
const WEEK = [
  { keys: ["mon", "segunda"], label: "Segunda" },
  { keys: ["tue", "terca"], label: "Terça" },
  { keys: ["wed", "quarta"], label: "Quarta" },
  { keys: ["thu", "quinta"], label: "Quinta" },
  { keys: ["fri", "sexta"], label: "Sexta" },
  { keys: ["sat", "sabado"], label: "Sábado" },
  { keys: ["sun", "domingo"], label: "Domingo" },
];

const short = (time: string) => {
  const [hour, minute] = time.split(":");
  return minute === "00" ? `${Number(hour)}h` : `${Number(hour)}h${minute}`;
};

const textOf = (hour?: Hour) =>
  hour?.open === true && !hour.closed && hour.start && hour.end
    ? `${short(hour.start)} às ${short(hour.end)}`
    : "Fechado";

/** Dias seguidos com o mesmo horário viram uma linha: "Segunda a sexta · 8h às 18h". */
export function groupOperatingHours(value: unknown): { days: string; hours: string }[] {
  if (!value || typeof value !== "object") return [];
  const source = value as Record<string, Hour>;
  const days = WEEK.map((day) => ({
    label: day.label,
    hours: textOf(source[day.keys[0]] ?? source[day.keys[1]]),
  }));
  if (days.every((day) => day.hours === "Fechado")) return [];

  const groups: { first: string; last: string; hours: string }[] = [];
  for (const day of days) {
    const current = groups[groups.length - 1];
    if (current?.hours === day.hours) current.last = day.label;
    else groups.push({ first: day.label, last: day.label, hours: day.hours });
  }
  if (groups.length === 1) return [{ days: "Todos os dias", hours: groups[0].hours }];
  return groups.map(({ first, last, hours }) => ({
    days: first === last ? first : `${first} a ${last.toLowerCase()}`,
    hours,
  }));
}

/** Abertura de uma data, para sugerir o horário da reserva. */
export function openingTime(value: unknown, date: Date): string | null {
  if (!value || typeof value !== "object") return null;
  const source = value as Record<string, Hour>;
  const day = WEEK[(date.getDay() + 6) % 7];
  const hour = source[day.keys[0]] ?? source[day.keys[1]];
  return hour?.open && /^\d{2}:\d{2}$/.test(hour.start ?? "") ? hour.start! : null;
}

const isOpen = (hour?: Hour) =>
  hour?.open === true && !hour.closed && !!hour.start && !!hour.end;
const dayOf = (source: Record<string, Hour>, date: Date) => {
  const day = WEEK[(date.getDay() + 6) % 7];
  return source[day.keys[0]] ?? source[day.keys[1]];
};
const hasOpenDay = (source: Record<string, Hour>) =>
  WEEK.some((day) => isOpen(source[day.keys[0]] ?? source[day.keys[1]]));

/** Por que o período não cabe no horário do pet sitter; vazio quando cabe. A API confere o mesmo. */
export function operatingHoursError(value: unknown, start: string, end: string): string {
  if (!value || typeof value !== "object") return "";
  const source = value as Record<string, Hour>;
  if (!hasOpenDay(source)) return "";
  const hour = dayOf(source, new Date(`${start.slice(0, 10)}T12:00`));
  if (!isOpen(hour)) return "O pet sitter não atende nesse dia. Escolha outra data.";
  const from = start.slice(11, 16);
  const to = end.slice(11, 16);
  if (start.slice(0, 10) !== end.slice(0, 10) || from < hour!.start! || to > hour!.end!)
    return `Nesse dia, o pet sitter atende das ${short(hour!.start!)} às ${short(hour!.end!)}.`;
  return "";
}

/** Primeiro dia aberto a partir da data; a própria data quando não há horário informado. */
export function nextOpenDay(value: unknown, from: Date): Date {
  if (!value || typeof value !== "object") return from;
  const source = value as Record<string, Hour>;
  for (let index = 0; index < 7; index++) {
    const day = new Date(from);
    day.setDate(day.getDate() + index);
    if (isOpen(dayOf(source, day))) return day;
  }
  return from;
}
