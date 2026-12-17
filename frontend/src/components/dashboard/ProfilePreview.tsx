import { useState } from "react";
import { MapPin, PawPrint, Phone } from "lucide-react";
import { RatingBadge } from "../reviews/RatingBadge";
import { useServices } from "../../lib/hooks/useServices";
import { BILLING_UNIT_LABELS, type Service } from "../../lib/services/serviceService";
import { formatMoney } from "../../lib/utils/masks";
import { DAYS, ROLE, WEEKDAYS, type PublicProfileForm } from "../../lib/validation/publicProfile";
import { cn } from "../../lib/utils";

/** Prévia do que o tutor vê, montada com o que está no formulário (salvo ou não). */
export function ProfilePreview({ form, role }: { form: PublicProfileForm; role?: number }) {
  // Loja não tem serviços nem card de vitrine: só a página.
  return role === ROLE.STORE ? (
    <PagePreview form={form} role={role} services={[]} />
  ) : (
    <ServicesPreview form={form} role={role} />
  );
}

function ServicesPreview({ form, role }: { form: PublicProfileForm; role?: number }) {
  const { services } = useServices();
  const [view, setView] = useState<"card" | "page">("card");
  const active = services.filter((service) => service.is_active);

  return (
    <>
      <div
        role="group"
        aria-label="Tipo de prévia"
        className="mb-4 grid grid-cols-2 rounded-xl bg-[var(--color-secondary-50)] p-1"
      >
        {(
          [
            ["card", "Card na vitrine"],
            ["page", "Página do perfil"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={view === value}
            onClick={() => setView(value)}
            className={cn(
              "min-h-10 rounded-lg text-sm font-bold text-[var(--color-secondary-700)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-secondary-600)]",
              view === value && "bg-white shadow-sm"
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {view === "card" ? (
        <CardPreview form={form} role={role} services={active} />
      ) : (
        <PagePreview form={form} role={role} services={active} />
      )}
    </>
  );
}

type PreviewProps = { form: PublicProfileForm; role?: number; services: Service[] };

const locationOf = (form: PublicProfileForm) =>
  [form.city.trim(), form.state].filter(Boolean).join(" / ");
const frame = "overflow-hidden rounded-2xl border border-slate-200 bg-white";

function Cover({ form, role }: { form: PublicProfileForm; role?: number }) {
  const image = role === ROLE.HOTEL ? form.gallery_images[0] || form.avatar_url : form.avatar_url;
  return image ? (
    <img src={image} alt="" className="h-44 w-full object-cover" />
  ) : (
    <div className="flex h-44 flex-col items-center justify-center gap-2 bg-[var(--color-secondary-50)] text-sm text-slate-600">
      <PawPrint className="h-10 w-10 text-[var(--color-secondary-300)]" aria-hidden="true" />
      Sua foto aparece aqui
    </div>
  );
}

function CardPreview({ form, role, services }: PreviewProps) {
  const cheapest = [...services].sort((a, b) => a.price - b.price)[0];
  const details = role === ROLE.HOTEL ? form.allowed_animals : form.sitter_roles;
  return (
    <div className={frame}>
      <Cover form={form} role={role} />
      <div className="space-y-2 p-4">
        <p className="break-words font-[family-name:var(--font-display)] text-xl font-extrabold text-slate-900">
          {form.business_name.trim() || "Nome do negócio"}
        </p>
        <RatingBadge rating_count={0} rating_avg={null} />
        <p className="flex items-center gap-1 text-sm text-slate-600">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          {locationOf(form) || "Cidade / UF"}
        </p>
        <p className="line-clamp-2 break-words text-sm text-slate-600">
          {form.description.trim() || "Sua descrição aparece aqui."}
        </p>
        {services.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {services.slice(0, 3).map((service) => (
              <li
                key={service.id}
                className="rounded-full bg-[var(--color-secondary-50)] px-2.5 py-1 text-xs font-semibold text-[var(--color-secondary-800)]"
              >
                {service.name}
              </li>
            ))}
          </ul>
        )}
        {details.length > 0 && (
          <p className="text-sm text-slate-600">
            <strong className="font-semibold text-slate-800">
              {role === ROLE.HOTEL ? "Aceita: " : "Especialidades: "}
            </strong>
            {details.join(", ")}
          </p>
        )}
        <p className="border-t border-slate-100 pt-3 font-bold text-slate-900">
          {cheapest ? (
            <>
              A partir de {formatMoney(cheapest.price)}{" "}
              <span className="text-sm font-normal text-slate-600">
                {BILLING_UNIT_LABELS[cheapest.billing_unit]}
              </span>
            </>
          ) : (
            <span className="text-sm font-medium text-slate-600">Cadastre um serviço para mostrar o preço</span>
          )}
        </p>
      </div>
    </div>
  );
}

function PagePreview({ form, role, services }: PreviewProps) {
  return (
    <div className={frame}>
      <Cover form={form} role={role} />
      <div className="space-y-3 p-4 text-sm text-slate-600">
        <div>
          <p className="break-words font-[family-name:var(--font-display)] text-xl font-extrabold text-slate-900">
            {form.business_name.trim() || "Nome do negócio"}
          </p>
          <p className="mt-1 flex items-center gap-1">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
            {/* Pet sitter publica só a cidade; endereço e telefone são de estabelecimentos. */}
            {role !== ROLE.SITTER && form.address_line.trim() ? `${form.address_line.trim()}, ` : ""}
            {locationOf(form) || "Cidade / UF"}
          </p>
          {role === ROLE.STORE && form.phone && (
            <p className="mt-1 flex items-center gap-1">
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              {form.phone}
            </p>
          )}
        </div>
        <p className="line-clamp-6 whitespace-pre-wrap break-words">
          {form.description.trim() || "Sua descrição aparece aqui."}
        </p>
        {role === ROLE.HOTEL && <p>{describeHours(form)}</p>}
        {services.length > 0 && (
          <ul className="divide-y divide-slate-100 border-y border-slate-100">
            {services.slice(0, 4).map((service) => (
              <li key={service.id} className="flex justify-between gap-3 py-2">
                <span className="min-w-0 break-words text-slate-800">{service.name}</span>
                <strong className="shrink-0 text-slate-900">{formatMoney(service.price)}</strong>
              </li>
            ))}
          </ul>
        )}
        {role === ROLE.HOTEL && form.amenities.length > 0 && (
          <p>
            <strong className="font-semibold text-slate-800">Comodidades: </strong>
            {form.amenities.join(", ")}
          </p>
        )}
        {role === ROLE.HOTEL && form.rules_policies.length > 0 && (
          <p>
            <strong className="font-semibold text-slate-800">Regras: </strong>
            {form.rules_policies.join(" · ")}
          </p>
        )}
      </div>
    </div>
  );
}

function describeHours({ operating_hours: hours }: PublicProfileForm) {
  const text = (id: string) =>
    hours[id].open ? `${hours[id].start} às ${hours[id].end}` : "fechado";
  if (WEEKDAYS.every((day) => text(day) === text("mon"))) {
    return `Seg. a sex.: ${text("mon")} · Sáb.: ${text("sat")} · Dom.: ${text("sun")}`;
  }
  return DAYS.map((day) => `${day.label.slice(0, 3)}.: ${text(day.id)}`).join(" · ");
}
