const TUTOR_ROLE = 5;

/** Comprar, reservar e avaliar são ações do tutor. Visitante segue livre: o login vem depois. */
export function isNonTutorAccount(user?: { role_id?: number } | null): boolean {
  return !!user && user.role_id !== TUTOR_ROLE;
}

export const TUTOR_ONLY_MESSAGE = "Disponível só para contas de tutor";
