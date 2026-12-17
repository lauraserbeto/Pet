import { useState } from "react";
import { Package } from "lucide-react";
import type { OrderItem } from "../../lib/services/orderService";
import { cn } from "../../lib/utils";

/** Foto do produto; sem foto ou com endereço quebrado, um ícone. O nome fica sempre ao lado. */
export function ProductThumb({ src, className }: { src?: string | null; className?: string }) {
  const [broken, setBroken] = useState<string | null>(null);
  const box = cn("size-20 shrink-0 rounded-xl border border-slate-200", className);
  if (!src || broken === src)
    return (
      <span
        className={cn(
          box,
          "flex items-center justify-center bg-[var(--color-secondary-50)] text-[var(--color-secondary-700)]"
        )}
      >
        <Package className="size-7" aria-hidden="true" />
      </span>
    );
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setBroken(src)}
      className={cn(box, "bg-white object-cover")}
    />
  );
}

/** Até três fotos do pedido; o que sobra vira "+2". */
export function OrderThumbs({ items }: { items: OrderItem[] }) {
  const shown = items.slice(0, items.length > 3 ? 2 : 3);
  const rest = items.length - shown.length;
  if (!items.length) return <ProductThumb />;
  return (
    <div className="flex shrink-0 gap-2">
      {shown.map((item) => (
        <ProductThumb
          key={item.id}
          src={item.product?.image_url}
          className={items.length > 1 ? "size-16" : undefined}
        />
      ))}
      {rest > 0 && (
        <span className="flex size-16 items-center justify-center rounded-xl bg-[var(--color-primary-50)] font-bold text-[var(--color-primary-800)]">
          +{rest}
          <span className="sr-only"> produtos</span>
        </span>
      )}
    </div>
  );
}
