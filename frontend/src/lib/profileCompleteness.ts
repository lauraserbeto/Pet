/**
 * Rótulos da completude do perfil público (espelha
 * `backend/src/utils/profileCompleteness.js`). `missingFields` impede a
 * publicação na vitrine; `recommendedFields` só melhora o perfil (G12).
 */
export interface ProfileCompleteness {
  isComplete: boolean;
  missingFields: string[];
  recommendedFields?: string[];
}

const REQUIRED_LABELS: Record<string, string> = {
  description: "Descrição",
  phone: "Telefone",
  zip_code: "CEP",
  city: "Cidade",
  services: "Ao menos um serviço ativo",
  gallery_images: "Ao menos uma imagem na galeria",
  sitter_roles: "Tipos de serviço",
};

const RECOMMENDED_LABELS: Record<string, string> = {
  avatar_url: "Foto de perfil",
  operating_hours: "Horário de funcionamento",
  allowed_animals: "Animais aceitos",
  amenities: "Comodidades",
  gallery_images: "Três ou mais imagens na galeria",
};

/** Aba do perfil público em que cada campo obrigatório é preenchido. */
const PROFILE_TABS: Record<string, string> = {
  description: "geral",
  phone: "geral",
  zip_code: "localizacao",
  city: "localizacao",
  sitter_roles: "operacao",
  gallery_images: "galeria",
};

/**
 * Para onde levar o parceiro. Serviço é cadastrado em Meus Serviços, não no
 * perfil: mandar para o perfil deixava a pessoa sem achar o que faltava.
 */
export function missingFieldActions(missing: string[]): { label: string; to: string }[] {
  const actions: { label: string; to: string }[] = [];
  const profileField = missing.find((field) => field !== "services");
  if (profileField) {
    actions.push({
      label: "Completar perfil",
      to: `/dashboard/perfil?aba=${PROFILE_TABS[profileField] ?? "geral"}`,
    });
  }
  if (missing.includes("services")) {
    actions.push({ label: "Cadastrar serviço", to: "/dashboard/servicos?novo=1" });
  }
  return actions;
}

export const requiredFieldLabel = (field: string) => REQUIRED_LABELS[field] ?? field;
export const recommendedFieldLabel = (field: string) => RECOMMENDED_LABELS[field] ?? field;
