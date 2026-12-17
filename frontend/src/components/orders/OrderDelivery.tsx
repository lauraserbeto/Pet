import { MapPin } from "lucide-react";
import { InfoCard } from "../ui/info-card";
import { formatShippingAddress, type OrderShippingAddress } from "../../lib/services/orderService";

/** Endereço escolhido na compra; pedidos anteriores ao E-05 não têm endereço gravado. */
export function OrderDelivery({
  address,
  note = "A entrega é combinada com a loja.",
}: {
  address?: OrderShippingAddress | null;
  note?: string;
}) {
  const lines = formatShippingAddress(address);
  return (
    <InfoCard icon={MapPin} title="Endereço de entrega">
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
      {lines && <p className="text-sm text-slate-600">{note}</p>}
    </InfoCard>
  );
}
