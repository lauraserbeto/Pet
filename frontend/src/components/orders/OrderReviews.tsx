import { ReviewComposer } from "../reviews/ReviewComposer";
import type { Order } from "../../lib/services/orderService";

/** Avaliação de cada produto de um pedido concluído, sem repetir produto. */
export function OrderReviews({ order }: { order: Order }) {
  if (order.status !== "CONCLUIDO") return null;
  const items = (order.items || []).filter(
    (item, index, all) => all.findIndex((value) => value.product_id === item.product_id) === index
  );
  return (
    <div className="flex flex-wrap gap-3 border-t border-slate-100 px-5 py-4">
      {items.map((item) => (
        <ReviewComposer
          key={item.product_id}
          completed
          label={item.product?.name || "produto"}
          origin={{ product_id: item.product_id, order_id: order.id }}
        />
      ))}
    </div>
  );
}
