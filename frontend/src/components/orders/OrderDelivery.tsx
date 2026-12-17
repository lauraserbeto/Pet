import { MapPin } from "lucide-react";
import { formatShippingAddress, type OrderShippingAddress } from "../../lib/services/orderService";

/** Endereço escolhido na compra; pedidos anteriores ao E-05 não têm endereço gravado. */
export function OrderDelivery({ address }: { address?: OrderShippingAddress | null }) {
  const lines = formatShippingAddress(address);
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="flex items-center gap-3 text-lg font-bold text-slate-900">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-secondary-50)] text-[var(--color-secondary-700)]">
          <MapPin className="size-5" aria-hidden="true" />
        </span>
        Endereço de entrega
      </h2>
      {lines ? (
        <address className="space-y-1 not-italic text-slate-700">
          {lines.map((line, index) => (
            <p key={line} className={index === 0 ? "font-semibold text-slate-900" : undefined}>
              {line}
            </p>
          ))}
        </address>
      ) : (
        <p className="text-slate-600">Endereço não registrado neste pedido.</p>
      )}
      {lines && <p className="text-sm text-slate-600">A entrega é combinada com a loja.</p>}
    </section>
  );
}
