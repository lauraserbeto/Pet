import { CreditCard, Home, Package, ShoppingBag, Truck } from "lucide-react";
import { orderStep } from "../../lib/orderProgress";
import { IconSteps } from "../ui/icon-steps";

const STEPS = [
  { label: "Pedido feito", icon: ShoppingBag },
  { label: "Pagamento", icon: CreditCard },
  { label: "Preparação", icon: Package },
  { label: "Envio", icon: Truck },
  { label: "Concluído", icon: Home },
];

export function OrderSteps({ status }: { status: string }) {
  const current = orderStep(status);
  if (current === null) return null;
  return <IconSteps label="Etapas do pedido" steps={STEPS} current={current} />;
}
