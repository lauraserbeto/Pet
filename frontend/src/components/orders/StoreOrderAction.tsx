import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../contexts/AuthContext";
import { nextOrderStep } from "../../lib/orderProgress";
import { orderService, type Order } from "../../lib/services/orderService";
import { ConfirmDialog } from "../ConfirmDialog";
import { Button } from "../ui/button";

/** O lojista avança o pedido uma etapa por vez; a API confere a ordem e o dono. */
export function StoreOrderAction({ order }: { order: Order }) {
  const { user } = useAuth();
  const client = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const next = nextOrderStep(order.status);
  const mutation = useMutation({
    mutationFn: (status: string) => orderService.updateStatus(order.id, status),
    onSuccess: (updated) => {
      client.setQueryData(["provider-orders", user?.id, "detail", order.id], updated);
      toast.success("Pedido atualizado. O cliente já vê a nova etapa.");
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Não foi possível atualizar o pedido."),
    // Também na falha: a etapa pode ter mudado em outra aba.
    onSettled: () => void client.invalidateQueries({ queryKey: ["provider-orders", user?.id] }),
  });
  if (!next) return null;

  return (
    <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <p className="text-sm text-slate-700">{next.hint}</p>
      <Button
        className="shrink-0 gap-2"
        disabled={mutation.isPending}
        onClick={() => setConfirming(true)}
      >
        {mutation.isPending ? "Atualizando..." : next.label}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Button>
      <ConfirmDialog
        open={confirming}
        title={next.question}
        description={`${next.consequence} Não dá para voltar a etapa depois.`}
        confirmLabel={next.label}
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          mutation.mutate(next.status);
        }}
      />
    </div>
  );
}
