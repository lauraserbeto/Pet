import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import {
  PAYMENT_POLICY,
  PAYMENT_POLICY_DESCRIPTIONS,
  PAYMENT_POLICY_LABELS,
  type PaymentPolicy,
} from "../../lib/constants/paymentPolicy";
import { cn } from "../../lib/utils";

/** Como o parceiro recebe. Só grava ao confirmar: a escolha muda todo novo agendamento. */
export function BillingDialog({
  open,
  policy,
  saving,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  policy: PaymentPolicy;
  saving: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (policy: PaymentPolicy) => Promise<void>;
}) {
  const [selected, setSelected] = useState(policy);

  useEffect(() => {
    if (open) setSelected(policy);
  }, [open, policy]);

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold text-[var(--color-secondary-900)]">
            Configuração de cobrança
          </DialogTitle>
          <DialogDescription className="text-slate-600">
            Vale para os novos agendamentos de todos os seus serviços.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void onSave(selected);
          }}
          className="space-y-5 pt-2"
        >
          <fieldset className="space-y-3" disabled={saving}>
            <legend className="sr-only">Quando o tutor paga</legend>
            {Object.values(PAYMENT_POLICY).map((option) => (
              <label
                key={option}
                className={cn(
                  "flex cursor-pointer gap-3 rounded-xl border-2 p-4 transition-colors focus-within:ring-2 focus-within:ring-[var(--color-secondary-600)] focus-within:ring-offset-2",
                  selected === option
                    ? "border-[var(--color-primary-500)] bg-[var(--color-primary-50)]"
                    : "border-slate-200 hover:border-slate-300"
                )}
              >
                <input
                  type="radio"
                  name="payment-policy"
                  value={option}
                  checked={selected === option}
                  onChange={() => setSelected(option)}
                  className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-primary-500)] outline-none"
                />
                <span>
                  <span className="block font-bold text-slate-900">
                    {PAYMENT_POLICY_LABELS[option]}
                  </span>
                  <span className="mt-0.5 block text-sm text-slate-600">
                    {PAYMENT_POLICY_DESCRIPTIONS[option]}
                  </span>
                </span>
              </label>
            ))}
          </fieldset>
          <DialogFooter className="gap-2 border-t border-slate-200 pt-5 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={saving || selected === policy}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
              {saving ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
