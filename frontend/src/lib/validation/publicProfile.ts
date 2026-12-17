import { CEP_MASKED_REGEX } from "../utils/masks";

export interface OperatingHour {
  open: boolean;
  start: string;
  end: string;
}
export type OperatingHours = Record<string, OperatingHour>;

export interface PublicProfileForm {
  business_name: string;
  phone: string;
  description: string;
  zip_code: string;
  address_line: string;
  city: string;
  state: string;
  avatar_url: string;
  operating_hours: OperatingHours;
  allowed_animals: string[];
  amenities: string[];
  gallery_images: string[];
  rules_policies: string[];
  highlights: string[];
  sitter_roles: string[];
}

export const ROLE = { STORE: 2, HOTEL: 3, SITTER: 4 } as const;

export const DAYS = [
  { id: "mon", label: "Segunda-feira" },
  { id: "tue", label: "Terça-feira" },
  { id: "wed", label: "Quarta-feira" },
  { id: "thu", label: "Quinta-feira" },
  { id: "fri", label: "Sexta-feira" },
  { id: "sat", label: "Sábado" },
  { id: "sun", label: "Domingo" },
] as const;
export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri"];

export const UF_LIST = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
];

export const LIMITS = { name: 150, description: 5000, address: 255, city: 100, rule: 200 };

// DDDs que existem no Brasil + celular (9 e mais 8 dígitos) ou fixo (começa de 2 a 5).
const PHONE_REGEX =
  /^\((?:1[1-9]|2[12478]|3[1-578]|4[1-9]|5[1345]|6[1-9]|7[134579]|8[1-9]|9[1-9])\) (?:9\d{4}|[2-5]\d{3})-\d{4}$/;
// Letras com acento, espaço, hífen, ponto e apóstrofo: "São José dos Campos", "Pau d'Arco".
const CITY_REGEX = /^\p{L}[\p{L}' .-]*$/u;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export type ProfileErrors = Partial<Record<keyof PublicProfileForm, string>>;

/** Erros por campo. Os campos obrigatórios aqui são os marcados com * na tela. */
export function validatePublicProfile(form: PublicProfileForm, role?: number): ProfileErrors {
  const errors: ProfileErrors = {};
  const name = form.business_name.trim();
  const description = form.description.trim();
  const address = form.address_line.trim();
  const city = form.city.trim();

  if (!form.avatar_url) errors.avatar_url = "Escolha uma foto de perfil.";

  if (!name) errors.business_name = "Informe o nome do negócio.";
  else if (name.length < 2) errors.business_name = "Use pelo menos 2 letras.";

  if (!description) errors.description = "Conte um pouco sobre o seu negócio.";
  else if (description.length < 10) errors.description = "Escreva pelo menos 10 caracteres.";

  if (!form.phone) errors.phone = "Informe o telefone.";
  else if (!PHONE_REGEX.test(form.phone))
    errors.phone = "Confira o DDD e o número. Ex.: (62) 99999-0000.";

  if (!form.zip_code) errors.zip_code = "Informe o CEP.";
  else if (!CEP_MASKED_REGEX.test(form.zip_code)) errors.zip_code = "O CEP tem 8 números.";

  if (!address) errors.address_line = "Informe o endereço.";
  else if (address.length < 5) errors.address_line = "Endereço muito curto.";

  if (!city) errors.city = "Informe a cidade.";
  else if (city.length < 2 || !CITY_REGEX.test(city)) errors.city = "Use só letras no nome da cidade.";

  if (!UF_LIST.includes(form.state)) errors.state = "Escolha o estado.";

  if (role === ROLE.HOTEL && form.allowed_animals.length === 0)
    errors.allowed_animals = "Marque pelo menos uma opção.";
  if (role === ROLE.SITTER && form.sitter_roles.length === 0)
    errors.sitter_roles = "Marque pelo menos uma especialidade.";
  if (role === ROLE.HOTEL || role === ROLE.STORE) {
    const message = validateHours(form.operating_hours);
    if (message) errors.operating_hours = message;
  }
  return errors;
}

function validateHours(hours: OperatingHours): string | undefined {
  const open = DAYS.filter((day) => hours[day.id]?.open);
  if (open.length === 0) return "Marque pelo menos um dia de funcionamento.";
  for (const day of open) {
    const { start, end } = hours[day.id];
    if (!TIME_REGEX.test(start) || !TIME_REGEX.test(end))
      return `${day.label}: informe a abertura e o fechamento.`;
    if (end <= start) return `${day.label}: o fechamento precisa ser depois da abertura.`;
  }
  return undefined;
}
