import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Heart, MapPin, PawPrint, Search } from "lucide-react";
import { providerService } from "../lib/services/providerService";
import { useFavorites } from "../contexts/FavoritesContext";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { HamsterLoader } from "./ui/HamsterLoader";
import { ImageWithFallback } from "../app/components/figma/ImageWithFallback";
import { RatingBadge } from "./reviews/RatingBadge";
import type { RatingSummary } from "../lib/services/reviewService";

type Kind = "HOTEL" | "SITTER";
interface PublicPartner extends RatingSummary {
  id: string;
  business_name?: string;
  description?: string;
  city?: string;
  state?: string;
  starting_price?: number | string | null;
  services?: { id: string; name: string; is_active: boolean }[];
  gallery_images?: string[];
  allowed_animals?: string[] | null;
  amenities?: string[] | null;
  sitter_roles?: string[] | null;
  user?: { full_name?: string; avatar_url?: string };
}

function startingPrice(partner: PublicPartner): number | null {
  const value = partner.starting_price;
  if (value === null || value === undefined || value === "") return null;
  const price = Number(value);
  return Number.isFinite(price) && price > 0 ? price : null;
}

// O Select do design system não aceita valor vazio.
const ALL_SERVICES = "__todos__";
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const asList = (value?: string[] | null) => (Array.isArray(value) ? value : []);
const activeServices = (partner: PublicPartner) =>
  partner.services?.filter((item) => item.is_active) || [];

export function PartnerDirectory({ kind }: { kind: Kind }) {
  const { isFavorite, toggle, favoritesDisabled } = useFavorites();
  const [partners, setPartners] = useState<PublicPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("name");
  const [service, setService] = useState("");
  const isHotel = kind === "HOTEL";
  const title = isHotel ? "Hotéis Pet" : "Pet Sitters";
  const basePath = isHotel ? "/hotels" : "/walkers";
  const nameOf = (partner: PublicPartner) =>
    partner.business_name || partner.user?.full_name || (isHotel ? "Hotel" : "Pet Sitter");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    const request =
      kind === "HOTEL" ? providerService.fetchHotels() : providerService.fetchSitters();
    request
      .then((data: PublicPartner[]) => {
        if (!cancelled) setPartners(data.filter((partner) => activeServices(partner).length > 0));
      })
      .catch(() => {
        if (!cancelled) {
          setPartners([]);
          setError(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [kind, attempt]);

  const serviceNames = [
    ...new Set(partners.flatMap((partner) => activeServices(partner).map((item) => item.name))),
  ].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const visible = partners
    .filter((partner) => {
      const text = [
        nameOf(partner),
        partner.city,
        partner.state,
        partner.description,
        ...activeServices(partner).map((item) => item.name),
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("pt-BR");
      return (
        text.includes(query.trim().toLocaleLowerCase("pt-BR")) &&
        (!service || activeServices(partner).some((item) => item.name === service))
      );
    })
    .sort((a, b) => {
      if (sort === "rating") {
        const value = (partner: PublicPartner) =>
          Number.isSafeInteger(partner.rating_count) &&
          (partner.rating_count || 0) > 0 &&
          typeof partner.rating_avg === "number" &&
          Number.isFinite(partner.rating_avg) &&
          partner.rating_avg >= 1 &&
          partner.rating_avg <= 5
            ? partner.rating_avg
            : -1;
        if (value(a) !== value(b)) return value(b) - value(a);
      }
      if (sort === "price") {
        const aPrice = startingPrice(a),
          bPrice = startingPrice(b);
        if (aPrice !== bPrice) return aPrice === null ? 1 : bPrice === null ? -1 : aPrice - bPrice;
      }
      return nameOf(a).localeCompare(nameOf(b), "pt-BR");
    });

  const hasFilters = query.trim() !== "" || service !== "";
  const clearFilters = () => {
    setQuery("");
    setService("");
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Fundo claro e título azul; a cor forte de cada vitrine fica na patinha. */}
      <header
        className={`relative overflow-hidden pb-20 pt-10 ${
          isHotel
            ? "bg-[var(--color-primary-100)]"
            : "bg-[var(--color-secondary-200)]"
        }`}
      >
        <PawPrint
          className={`pointer-events-none absolute right-4 top-3 hidden h-32 w-32 rotate-12 fill-current sm:block lg:right-16 ${
            isHotel ? "text-[var(--color-primary-500)]" : "text-[var(--color-secondary-500)]"
          }`}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-5xl px-4">
          <h1 className="text-3xl font-black text-[var(--color-secondary-700)] md:text-5xl">{title}</h1>
          <p className="mt-2 max-w-xl text-lg text-slate-700">
            {isHotel
              ? "Compare serviços, preços e avaliações e solicite a hospedagem do seu pet."
              : "Encontre quem cuida ou passeia com seu pet e solicite o atendimento pelo site."}
          </p>
        </div>
      </header>

      <main className="relative mx-auto -mt-12 max-w-5xl space-y-5 px-4" aria-busy={loading}>
        {/* Celular: busca em largura total e os dois seletores lado a lado;
            a partir de sm volta a uma linha (auditoria visual G16). */}
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-md sm:grid-cols-[minmax(0,1fr)_13rem_12rem] sm:items-end">
          <label className="col-span-2 flex min-w-0 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 focus-within:border-[var(--color-primary-400)] focus-within:ring-2 focus-within:ring-[var(--color-primary-200)] sm:col-span-1">
            <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <input
              aria-label="Buscar por nome, local ou serviço"
              placeholder="Buscar por nome, local ou serviço"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-11 w-full min-w-0 bg-transparent text-sm outline-none"
            />
          </label>
          <div className="min-w-0 space-y-1">
            <span className="text-xs font-medium text-slate-600" aria-hidden="true">
              Serviço
            </span>
            <Select
              value={service || ALL_SERVICES}
              onValueChange={(value) => setService(value === ALL_SERVICES ? "" : value)}
            >
              <SelectTrigger aria-label="Serviço" className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_SERVICES}>Todos os serviços</SelectItem>
                {serviceNames.map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="min-w-0 space-y-1">
            <span className="text-xs font-medium text-slate-600" aria-hidden="true">
              Ordenar por
            </span>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger aria-label="Ordenar por" className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Nome</SelectItem>
                <SelectItem value="price">Menor preço</SelectItem>
                <SelectItem value="rating">Melhor avaliados</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {loading ? (
          <HamsterLoader message={`Buscando ${title.toLowerCase()}...`} size="sm" />
        ) : error ? (
          <div
            role="alert"
            className="space-y-3 rounded-2xl border border-slate-200 bg-white px-4 py-12 text-center"
          >
            <p>Não foi possível carregar {isHotel ? "os hotéis" : "os Pet Sitters"}.</p>
            <Button onClick={() => setAttempt((value) => value + 1)}>Tentar novamente</Button>
          </div>
        ) : (
          <>
            <p role="status" className="text-sm text-slate-600">
              {visible.length}{" "}
              {visible.length === 1 ? "resultado encontrado" : "resultados encontrados"}
            </p>
            {visible.length === 0 && (
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-14 text-center">
                <PawPrint
                  className="mb-4 h-12 w-12 text-[var(--color-primary-300)]"
                  aria-hidden="true"
                />
                <p className="text-lg font-bold text-slate-900">
                  {isHotel ? "Nenhum hotel encontrado" : "Nenhum profissional encontrado"}
                </p>
                <p className="mt-1 max-w-md text-sm text-slate-600">
                  {hasFilters
                    ? "Tente outra busca ou volte a ver todos os serviços."
                    : isHotel
                      ? "Ainda não há hotéis disponíveis. Volte em breve."
                      : "Ainda não há Pet Sitters disponíveis. Volte em breve."}
                </p>
                {hasFilters && (
                  <Button variant="outline" className="mt-4" onClick={clearFilters}>
                    Limpar filtros
                  </Button>
                )}
              </div>
            )}
            <div className="space-y-4">
              {visible.map((partner) => (
                <PartnerCard
                  key={partner.id}
                  partner={partner}
                  isHotel={isHotel}
                  name={nameOf(partner)}
                  href={`${basePath}/${partner.id}`}
                  favorite={isFavorite(kind, partner.id)}
                  onToggleFavorite={
                    favoritesDisabled ? undefined : () => void toggle(kind, partner.id)
                  }
                />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

/** Card da vitrine. Mostra apenas o que o parceiro cadastrou; nada é estimado. */
function PartnerCard({
  partner,
  isHotel,
  name,
  href,
  favorite,
  onToggleFavorite,
}: {
  partner: PublicPartner;
  isHotel: boolean;
  name: string;
  href: string;
  favorite: boolean;
  /** Ausente quando a conta não pode favoritar. */
  onToggleFavorite?: () => void;
}) {
  const price = startingPrice(partner);
  const location = [partner.city, partner.state].filter(Boolean).join(" / ");
  const image = isHotel
    ? partner.gallery_images?.[0] || partner.user?.avatar_url
    : partner.user?.avatar_url;
  const services = activeServices(partner);
  const details = asList(isHotel ? partner.amenities : partner.sitter_roles);
  const animals = isHotel ? asList(partner.allowed_animals) : [];

  return (
    <article
      aria-label={name}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md sm:flex-row"
    >
      <div className="relative h-48 shrink-0 overflow-hidden bg-slate-100 sm:h-auto sm:min-h-52 sm:w-64">
        <ImageWithFallback
          src={image || "/email-assets/petplus-logo.png"}
          alt={image ? name : "Pet+"}
          className={`absolute inset-0 h-full w-full ${image ? "object-cover" : "object-contain p-10"}`}
        />
      </div>
      {onToggleFavorite && (
      <button
        type="button"
        title="Favoritos"
        aria-label={favorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
        aria-pressed={favorite}
        onClick={onToggleFavorite}
        className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-700)]"
      >
        <Heart className={`h-5 w-5 ${favorite ? "fill-red-500 text-red-500" : "text-slate-500"}`} />
      </button>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-3 p-5">
        <div className="space-y-1 sm:pr-12">
          <h2 className="break-words text-xl font-bold text-slate-900">
            <Link
              to={href}
              className="transition-colors hover:text-[var(--color-primary-700)] hover:underline"
            >
              {name}
            </Link>
          </h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <RatingBadge {...partner} />
            {location && (
              <p className="flex items-center gap-1 text-sm text-slate-600">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                {location}
              </p>
            )}
          </div>
        </div>

        {partner.description && (
          <p className="line-clamp-2 break-words text-sm text-slate-600">{partner.description}</p>
        )}

        <ul aria-label="Serviços" className="flex flex-wrap gap-2">
          {services.slice(0, 4).map((item) => (
            <li
              key={item.id}
              className="break-words rounded-full bg-[var(--color-secondary-50)] px-3 py-1 text-xs font-semibold text-[var(--color-secondary-800)]"
            >
              {item.name}
            </li>
          ))}
          {services.length > 4 && (
            <li className="px-1 py-1 text-xs text-slate-600">e mais {services.length - 4}</li>
          )}
        </ul>

        {(details.length > 0 || animals.length > 0) && (
          <dl className="space-y-1 text-sm text-slate-600">
            {animals.length > 0 && (
              <div>
                <dt className="inline font-semibold text-slate-800">Aceita: </dt>
                <dd className="inline">{animals.join(", ")}</dd>
              </div>
            )}
            {details.length > 0 && (
              <div className="line-clamp-1">
                <dt className="inline font-semibold text-slate-800">
                  {isHotel ? "Comodidades: " : "Especialidades: "}
                </dt>
                <dd className="inline">{details.join(", ")}</dd>
              </div>
            )}
          </dl>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <p className="text-lg font-bold text-slate-900">
            {price === null ? (
              <span className="text-sm font-medium text-slate-600">Preço não informado</span>
            ) : (
              <>
                <span>A partir de {currency.format(price)}</span>{" "}
                <span className="text-sm font-normal text-slate-600">
                  {isHotel ? "por diária" : "por hora"}
                </span>
              </>
            )}
          </p>
          <Button asChild>
            <Link to={href}>{isHotel ? "Ver detalhes" : "Ver perfil"}</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
