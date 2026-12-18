import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "../../contexts/AuthContext";
import { markSeen, noticeKey } from "../../lib/notices";
import { orderService, type Order } from "../../lib/services/orderService";
import { ConfirmDialog } from "../ConfirmDialog";
import { Button } from "../ui/button";

/** O tutor desiste do pedido enquanto não pagou. */
export function TutorCancelOrder({ order }: { order: Order }) {
  const { user } = useAuth();
  const client = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const mutation = useMutation({
    mutationFn: () => orderService.cancelOrder(order.id),
    onSuccess: (updated) => {
      // A própria ação não vira aviso.
      markSeen(user?.id, noticeKey("order", updated.id, updated.status));
      client.setQueryData(["tutor-orders", user?.id, "detail", order.id], updated);
      toast.success("Pedido cancelado.");
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Não foi possível cancelar o pedido."),
    // Também na falha: o pagamento pode ter sido confirmado nesse meio-tempo.
    onSettled: () => void client.invalidateQueries({ queryKey: ["tutor-orders", user?.id] }),
  });
  if (order.status !== "AGUARDANDO_PAGAMENTO") return null;

  return (
    <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <p className="text-sm text-slate-700">Desistiu da compra? Cancele enquanto não pagou.</p>
      <Button
        variant="outline"
        className="shrink-0"
        disabled={mutation.isPending}
        onClick={() => setConfirming(true)}
      >
        {mutation.isPending ? "Cancelando..." : "Cancelar pedido"}
      </Button>
      <ConfirmDialog
        open={confirming}
        title="Cancelar este pedido?"
        description="Os produtos voltam para o estoque da loja e o pedido não poderá mais ser pago. Nada foi cobrado."
        confirmLabel="Cancelar pedido"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          mutation.mutate();
        }}
      />
    </div>
  );
}
