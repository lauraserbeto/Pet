import { Bed, PawPrint, Shield, Store, User, type LucideIcon } from "lucide-react";

const ROLES: Record<number, { name: string; icon: LucideIcon }> = {
  1: { name: "Admin", icon: Shield },
  2: { name: "Lojista", icon: Store },
  3: { name: "Hotel", icon: Bed },
  4: { name: "Pet Sitter", icon: PawPrint },
  5: { name: "Tutor", icon: User },
};

/** Papel da conta nas listas do admin. */
export function RoleLabel({ roleId }: { roleId?: number }) {
  const { name, icon: Icon } = ROLES[roleId ?? 0] ?? { name: "Desconhecido", icon: User };
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <Icon className="size-4 shrink-0 text-[var(--color-secondary-700)]" aria-hidden="true" />
      {name}
    </span>
  );
}
