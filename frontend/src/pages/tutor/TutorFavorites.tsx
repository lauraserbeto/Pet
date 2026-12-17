import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Heart, MapPin, PawPrint } from "lucide-react";
import { ImageWithFallback } from "../../app/components/figma/ImageWithFallback";
import { Button } from "../../components/ui/button";
import { HamsterLoader } from "../../components/ui/HamsterLoader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { useAuth } from "../../contexts/AuthContext";
import { useFavorites } from "../../contexts/FavoritesContext";
import {
  favoriteService,
  type FavoriteHydrated,
  type FavoriteTargetType,
} from "../../lib/services/favoriteService";
import { formatMoney } from "../../lib/utils/masks";

type Tab = "all" | FavoriteTargetType;

const TABS: { value: Tab; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "PRODUCT", label: "Produtos" },
  { value: "HOTEL", label: "Hotéis" },
  { value: "SITTER", label: "Pet Sitters" },
];

const TYPES: Record<FavoriteTargetType, { label: string; path: string; action: string }> = {
  PRODUCT: { label: "Produto", path: "/shopping", action: "Ver produto" },
  HOTEL: { label: "Hotel", path: "/hotels", action: "Ver hotel" },
  SITTER: { label: "Pet Sitter", path: "/walkers", action: "Ver perfil" },
};

/** Favoritos do tutor: o coração das vitrines salvava, mas não havia onde ver. */
export function TutorFavorites() {
  const { user } = useAuth();
  const { isFavorite, toggle } = useFavorites();
  const [tab, setTab] = useState<Tab>("all");
  const query = useQuery({
    queryKey: ["favorites", user?.id],
    queryFn: () => favoriteService.list(),
    staleTime: 0,
  });

  // O contexto é a fonte do coração: o que for desfavoritado sai da lista na hora.
  const favorites = (query.data ?? []).filter((item) =>
    isFavorite(item.target_type, item.target_id)
  );
  const visible = favorites.filter((item) => tab === "all" || item.target_type === tab);

  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-3xl font-black text-[var(--color-secondary-700)]">Meus Favoritos</h1>
        <p className="mt-1 text-slate-600">
          Os produtos, hotéis e pet sitters que você marcou com o coração.
        </p>
      </div>
      <Tabs value={tab} onValueChange={(value) => setTab(value as Tab)}>
        <TabsList aria-label="Tipo de favorito" className="max-w-full overflow-x-auto">
          {TABS.map((item) => (
            <TabsTrigger key={item.value} value={item.value}>
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={tab} className="mt-5">
          {query.isPending ? (
            <HamsterLoader size="sm" message="Carregando favoritos..." />
          ) : query.isError ? (
            <div role="alert" className="space-y-3 rounded-2xl bg-white py-12 text-center">
              <p>Não foi possível carregar seus favoritos.</p>
              <Button onClick={() => void query.refetch()}>Tentar novamente</Button>
            </div>
          ) : visible.length === 0 ? (
            <EmptyFavorites tab={tab} />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((item) => (
                <FavoriteCard
                  key={item.id}
                  item={item}
                  onRemove={() => void toggle(item.target_type, item.target_id)}
                />
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>
    </section>
  );
}

function FavoriteCard({ item, onRemove }: { item: FavoriteHydrated; onRemove: () => void }) {
  const { target, target_type: type } = item;
  const isProduct = type === "PRODUCT";
  const info = TYPES[type];
  const name: string = isProduct ? target.name : target.business_name;
  const image: string | undefined = isProduct
    ? target.image_url
    : (type === "HOTEL" && target.gallery_images?.[0]) || target.user?.avatar_url;
  const location = [target.city, target.state].filter(Boolean).join(" / ");
  const unavailable = isProduct && target.status !== "ACTIVE";

  return (
    <li className="relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="relative aspect-[16/10] bg-slate-100">
        <ImageWithFallback
          src={image || "/email-assets/petplus-logo.png"}
          alt={image ? name : "Pet+"}
          className={`h-full w-full ${image && !isProduct ? "object-cover" : "object-contain p-5"}`}
        />
      </div>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remover dos favoritos: ${name}`}
        className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-secondary-600)]"
      >
        <Heart className="h-5 w-5 fill-red-500 text-red-500" aria-hidden="true" />
      </button>
      <div className="flex flex-1 flex-col gap-1.5 p-5">
        <p className="text-sm text-slate-600">{info.label}</p>
        <h2 className="line-clamp-2 text-lg font-bold text-slate-900">{name}</h2>
        {isProduct ? (
          <p className="text-lg font-bold text-slate-900">{formatMoney(target.price)}</p>
        ) : (
          location && (
            <p className="flex items-center gap-1 text-sm text-slate-600">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              {location}
            </p>
          )
        )}
        <div className="mt-auto pt-3">
          {unavailable ? (
            <p className="text-sm font-semibold text-slate-600">Produto indisponível no momento</p>
          ) : (
            <Button asChild variant="outline" className="w-full">
              <Link to={`${info.path}/${item.target_id}`}>{info.action}</Link>
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}

function EmptyFavorites({ tab }: { tab: Tab }) {
  const destination = tab === "all" ? "/shopping" : TYPES[tab].path;
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-14 text-center">
      <PawPrint className="h-12 w-12 text-[var(--color-primary-300)]" aria-hidden="true" />
      <p className="mt-4 text-lg font-bold text-slate-900">Nenhum favorito por aqui</p>
      <p className="mt-1 max-w-md text-sm text-slate-600">
        Toque no coração de um produto, hotel ou pet sitter para guardar nesta tela.
      </p>
      <Button asChild className="mt-5">
        <Link to={destination}>Explorar</Link>
      </Button>
    </div>
  );
}
