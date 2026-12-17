import type { Service } from "./services/serviceService";

/** Serviços ativos com preço válido, do mais barato ao mais caro. */
export function publicServices(value: unknown) {
  return (Array.isArray(value) ? (value as Service[]) : [])
    .filter((service) => service.is_active)
    .map((service) => ({ ...service, price: Number(service.price) }))
    .filter((service) => Number.isFinite(service.price) && service.price > 0)
    .sort((a, b) => a.price - b.price);
}
