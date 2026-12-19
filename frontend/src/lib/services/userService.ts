import { httpClient } from "../httpClient";
import type { AuthUser } from "../../contexts/AuthContext";

export type UpdateProfileDTO = {
  full_name?: string;
  phone?: string;
  avatar_url?: string;
};

export type ChangePasswordDTO = {
  currentPassword: string;
  newPassword: string;
};

export type SitterEvaluationPayload = {
  experience_details: unknown;
  environment_photos: string[];
  quiz_answers: unknown;
};

export type SitterEvaluationStatus = "PENDING" | "APPROVED" | "REJECTED";

export type SitterEvaluation = {
  id: string;
  user_id: string;
  status: SitterEvaluationStatus;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  experience_details: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  environment_photos: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  quiz_answers: any;
  feedback?: string;
  created_at: string;
  user?: { full_name: string; email: string };
};

export type AdminUser = {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  role_id: number;
  is_active?: boolean | null;
  onboarding_step?: string | null;
  created_at: string;
  role?: { name: string } | null;
  provider?: { business_name: string; status: string; document: string } | null;
};

export type ListUsersParams = {
  role_id?: number;
  q?: string;
  page?: number;
  limit?: number;
};

export const userService = {
  // Retorna os dados do próprio usuário
  getMe() {
    return httpClient.get<AuthUser>("/users/me");
  },

  // Atualiza nome, telefone e avatar; retorna o usuário atualizado
  updateMe(payload: UpdateProfileDTO) {
    return httpClient.put<AuthUser>("/users/me", payload);
  },

  // Atualiza a senha (requer senha atual)
  changePassword(payload: ChangePasswordDTO) {
    return httpClient.patch<void>("/users/me/password", payload);
  },

  // Upload do avatar como base64 data URL (formato `data:image/...;base64,...`)
  uploadAvatar(image: string) {
    return httpClient.post<AuthUser>("/users/me/avatar", { image });
  },

  // Envia avaliação para ser Sitter
  /** Candidatura mais recente do próprio pet sitter. */
  async getMyEvaluation() {
    const { evaluation } = await httpClient.get<{ evaluation: SitterEvaluation | null }>(
      "/users/me/evaluations"
    );
    return evaluation;
  },

  submitSitterEvaluation(payload: SitterEvaluationPayload) {
    // Até 6 fotos de 2 MB: os 20 s padrão não bastam em conexão lenta.
    return httpClient.post("/users/me/evaluations", payload, { timeoutMs: 90_000 });
  },

  // --- MÉTODOS DE ADMINISTRADOR ---

  getEvaluations(status: SitterEvaluationStatus = "PENDING") {
    return httpClient.get<SitterEvaluation[]>(`/users/admin/evaluations`, { query: { status } });
  },

  getPendingEvaluations() {
    return this.getEvaluations("PENDING");
  },

  reviewEvaluation(
    id: string,
    status: Exclude<SitterEvaluationStatus, "PENDING">,
    feedback?: string
  ) {
    return httpClient.patch<{ message: string }>(`/users/admin/evaluations/${id}`, {
      status,
      feedback,
    });
  },

  // Lista todos os usuários da plataforma (tutores, parceiros e admins).
  async listUsers(params: ListUsersParams = {}) {
    const { data, headers } = await httpClient.getWithHeaders<AdminUser[]>(`/users/admin/users`, {
      query: { ...params },
    });
    const total = Number(headers.get("X-Total-Count") ?? data.length);
    return { users: data, total: Number.isFinite(total) ? total : data.length };
  },
};
