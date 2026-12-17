import { SPECIES_LABEL, type Pet } from "./services/petService";

/**
 * Data de nascimento é só dia, gravada à meia-noite UTC. Lida no fuso do Brasil,
 * apareceria um dia antes; por isso usa o dia gravado, sem converter.
 */
const dayParts = (value?: string | null) => /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? "");

export function petAge(birthDate?: string | null, now = new Date()): string {
  const match = dayParts(birthDate);
  if (!match) return "Não informada";
  const [year, month, day] = match.slice(1).map(Number);
  const months =
    (now.getFullYear() - year) * 12 + (now.getMonth() + 1 - month) - (now.getDate() < day ? 1 : 0);
  if (months < 1) return "Menos de 1 mês";
  if (months < 12) return `${months} ${months === 1 ? "mês" : "meses"}`;
  const years = Math.floor(months / 12);
  return `${years} ${years === 1 ? "ano" : "anos"}`;
}

export function petBirthDate(birthDate?: string | null): string | null {
  const match = dayParts(birthDate);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : null;
}

export function petWeight(weight?: number | string | null): string {
  const value = Number(weight);
  return value > 0
    ? `${value.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} kg`
    : "Não informado";
}

export function petKind(pet: Pick<Pet, "species" | "breed">): string {
  return [SPECIES_LABEL[pet.species], pet.breed].filter(Boolean).join(" · ");
}
