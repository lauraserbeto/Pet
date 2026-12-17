/**
 * Máscaras de input para dados brasileiros. Recebem qualquer string
 * (com ou sem caracteres não-numéricos) e devolvem o valor formatado.
 *
 * Use junto com React Hook Form interceptando o onChange:
 *
 *   const reg = register("phone");
 *   <input
 *     {...reg}
 *     onChange={(e) => { e.target.value = formatPhone(e.target.value); reg.onChange(e); }}
 *   />
 */

export function formatPhone(value: string): string {
  const digits = (value ?? "").replace(/\D/g, "").slice(0, 11);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

export function formatCep(value: string): string {
  const digits = (value ?? "").replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

// ─── Documentos (CPF / CNPJ) ───

export function formatCpf(value: string): string {
  const d = (value ?? "").replace(/\D/g, "").slice(0, 11);
  return d
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export function formatCnpj(value: string): string {
  const d = (value ?? "").replace(/\D/g, "").slice(0, 14);
  return d
    .replace(/(\d{2})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1/$2")
    .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
}

/** Formata o documento decidindo pela quantidade de dígitos: >11 → CNPJ, senão CPF. */
export function formatDocument(value: string): string {
  const digits = (value ?? "").replace(/\D/g, "");
  return digits.length > 11 ? formatCnpj(digits) : formatCpf(digits);
}

/** Validação leve (bem-formado): 11 dígitos (CPF) ou 14 (CNPJ), não todos iguais. */
export function isValidDocument(value: string): boolean {
  const digits = (value ?? "").replace(/\D/g, "");
  if (digits.length !== 11 && digits.length !== 14) return false;
  if (/^(\d)\1+$/.test(digits)) return false;
  return true;
}

// Regex que casa o valor já formatado pelas máscaras acima.
// Use no front; o backend é mais tolerante (aceita com/sem máscara).
export const PHONE_MASKED_REGEX = /^\(\d{2}\) \d{4,5}-\d{4}$/;
export const CEP_MASKED_REGEX = /^\d{5}-\d{3}$/;

// ─── Dinheiro (R$) ───

const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
/** Espaço comum: o Intl usa espaço não separável, que atrapalha comparar e colar. */
const normalizeSpace = (value: string) => value.replace(/\u00a0/g, " ");

/** Máscara de digitação: "12990" → "R$ 129,90". Vazio continua vazio. */
export function maskMoney(value: string): string {
  // Dez dígitos = R$ 99.999.999,99, o limite aceito pela API.
  const digits = (value ?? "").replace(/\D/g, "").replace(/^0+/, "").slice(0, 10);
  return digits ? normalizeSpace(BRL.format(Number(digits) / 100)) : "";
}

/**
 * Valor vindo da API (número ou texto como "120" e "120.5") → "R$ 120,00".
 * Não use `maskMoney` aqui: ela lê dígitos como centavos e mostraria R$ 1,20.
 */
export function formatMoney(value: number | string | null | undefined): string {
  const number = Number(value ?? 0);
  return normalizeSpace(BRL.format(Number.isFinite(number) ? number : 0));
}

/** "R$ 1.234,56" → 1234.56. Vazio vira 0. */
export function parseMoney(value: string): number {
  return Number((value ?? "").replace(/\D/g, "") || 0) / 100;
}
