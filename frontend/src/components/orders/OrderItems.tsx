import type { ReactNode } from "react";
import { Link } from "react-router";
import { formatBRL, type Order } from "../../lib/services/orderService";
import { paymentConfirmed } from "../../lib/services/paymentService";
import { ProductThumb } from "./ProductThumb";

/** Itens e total do pedido, no detalhe do tutor e no do lojista. */
export function OrderItems({
  order,
  subtitle,
  totalLabel,
  showSku = false,
  children,
}: {
  order: Order;
  subtitle?: ReactNode;
  totalLabel?: string;
  showSku?: boolean;
  children?: ReactNode;
}) {
  const items = order.items || [];
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <h2 className="text-lg font-bold text-slate-900">Itens do pedido</h2>
        {subtitle}
      </div>
      <ul className="divide-y divide-slate-100">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-4 p-5">
            <ProductThumb src={item.product?.image_url} />
            <div className="min-w-0 flex-1">
              <Link
                to={`/shopping/${item.product_id}`}
                className="line-clamp-2 break-words font-semibold text-slate-900 hover:underline"
              >
                {item.product?.name || "Produto"}
              </Link>
              <p className="mt-1 break-words text-sm text-slate-600">
                {item.quantity} x {formatBRL(item.unit_price)}
                {showSku && item.product?.sku && ` · SKU: ${item.product.sku}`}
              </p>
            </div>
            <p className="shrink-0 font-bold text-slate-900">
              {formatBRL(item.line_total || Number(item.unit_price) * item.quantity)}
            </p>
          </li>
        ))}
        {!items.length && (
          <li className="p-5 text-sm text-slate-600">Nenhum item disponível neste pedido.</li>
        )}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-primary-200)] bg-[var(--color-primary-50)] px-5 py-4">
        <p className="font-semibold text-slate-800">
          {totalLabel ?? (paymentConfirmed(order.status) ? "Total pago" : "Total do pedido")}
        </p>
        <p className="text-2xl font-extrabold text-slate-900 font-[family-name:var(--font-display)]">
          {formatBRL(order.total_price)}
        </p>
      </div>
      {children}
    </section>
  );
}
