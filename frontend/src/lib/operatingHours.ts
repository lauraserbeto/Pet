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
