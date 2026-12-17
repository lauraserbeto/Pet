import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { ArrowLeft, ChevronLeft, ChevronRight, Heart, Link2, PawPrint } from "lucide-react";
import { toast } from "sonner";
import { ImageWithFallback } from "../../app/components/figma/ImageWithFallback";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../ui/dialog";
import { useFavorites } from "../../contexts/FavoritesContext";
import type { FavoriteTargetType } from "../../lib/services/favoriteService";
import { cn } from "../../lib/utils";

/** Peças das páginas públicas de hotel e de pet sitter. */

export const pageContainer = "mx-auto max-w-6xl px-4 sm:px-6";

export function ProfileTopBar({
  backTo,
  backLabel,
  kind,
  id,
}: {
  backTo: string;
  backLabel: string;
  kind: FavoriteTargetType;
  id: string;
}) {
  const { isFavorite, toggle, favoritesDisabled } = useFavorites();
  const favorite = isFavorite(kind, id);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copiado!");
    } catch {
      toast.error("Não foi possível copiar o link.");
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-4">
      <Link
        to={backTo}
        className="inline-flex min-h-11 items-center gap-2 rounded-md font-semibold text-[var(--color-secondary-700)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-secondary-600)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {backLabel}
      </Link>
      <div className="flex gap-2">
        <Button type="button" variant="outline" onClick={() => void copyLink()}>
          <Link2 className="mr-2 h-4 w-4" aria-hidden="true" />
          Copiar link
        </Button>
        {!favoritesDisabled && (
          <Button
            type="button"
            variant="outline"
            aria-pressed={favorite}
            aria-label={favorite ? "Remover dos favoritos" : "Favoritar"}
            onClick={() => void toggle(kind, id)}
          >
            <Heart
              className={cn("mr-2 h-4 w-4", favorite && "fill-red-500 text-red-500")}
              aria-hidden="true"
            />
            {favorite ? "Favorito" : "Favoritar"}
          </Button>
        )}
      </div>
    </div>
  );
}

/** Mosaico no computador, carrossel por toque no celular; clicar amplia. */
export function PhotoGallery({ images, name }: { images: string[]; name: string }) {
  const [open, setOpen] = useState<number | null>(null);
  if (images.length === 0)
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-3xl bg-[var(--color-secondary-50)] text-slate-600">
        <PawPrint className="h-12 w-12 text-[var(--color-secondary-300)]" aria-hidden="true" />
        Nenhuma foto cadastrada
      </div>
    );

  const shown = images.slice(0, 3);
  const move = (step: number) =>
    setOpen((current) => ((current ?? 0) + step + images.length) % images.length);

  return (
    <>
      <div
        className={cn(
          "relative flex snap-x snap-mandatory gap-2.5 overflow-x-auto rounded-3xl sm:grid sm:h-[420px] sm:overflow-hidden",
          shown.length === 1 && "sm:grid-cols-1",
          shown.length === 2 && "sm:grid-cols-2",
          shown.length === 3 && "sm:grid-cols-[2fr_1fr] sm:grid-rows-2"
        )}
      >
        {images.map((image, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setOpen(index)}
            aria-label={`Ampliar foto ${index + 1} de ${images.length}`}
            className={cn(
              "group h-64 shrink-0 snap-start overflow-hidden rounded-2xl bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-secondary-600)] sm:h-full sm:w-auto sm:rounded-none",
              images.length === 1 ? "w-full" : "w-[90%]",
              index >= 3 && "sm:hidden",
              shown.length === 3 && index === 0 && "sm:row-span-2"
            )}
          >
            <ImageWithFallback
              src={image}
              alt={`${name}, foto ${index + 1}`}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
            />
          </button>
        ))}
        {images.length > 1 && (
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(0)}
            className="absolute bottom-4 right-4 hidden font-bold text-[var(--color-secondary-700)] sm:inline-flex"
          >
            Ver as {images.length} fotos
          </Button>
        )}
      </div>

      <Dialog open={open !== null} onOpenChange={(next) => !next && setOpen(null)}>
        <DialogContent
          className="w-[calc(100%-2rem)] max-w-4xl rounded-2xl p-4 pt-12"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") move(1);
            if (event.key === "ArrowLeft") move(-1);
          }}
        >
          <DialogTitle className="sr-only">Fotos de {name}</DialogTitle>
          <DialogDescription className="sr-only">
            Use as setas do teclado ou os botões para trocar de foto.
          </DialogDescription>
          {open !== null && (
            <>
              <img
                src={images[open]}
                alt={`${name}, foto ${open + 1}`}
                className="mx-auto max-h-[70vh] max-w-full rounded-xl object-contain"
              />
              {images.length > 1 && (
                <div className="flex items-center justify-between gap-3">
                  <Button type="button" variant="outline" onClick={() => move(-1)}>
                    <ChevronLeft className="mr-1 h-4 w-4" aria-hidden="true" />
                    Anterior
                  </Button>
                  <span aria-live="polite">
                    {open + 1} de {images.length}
                  </span>
                  <Button type="button" variant="outline" onClick={() => move(1)}>
                    Próxima
                    <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

/**
 * Conteúdo e cartão de reserva. No celular o cartão vem logo depois dos
 * serviços; no computador fica fixo ao lado durante a rolagem.
 */
export function ProfileLayout({
  main,
  booking,
  rest,
}: {
  main: ReactNode;
  booking: ReactNode;
  rest: ReactNode;
}) {
  return (
    <div className="grid gap-x-12 lg:grid-cols-[minmax(0,1fr)_23rem] lg:grid-rows-[auto_1fr]">
      <div>{main}</div>
      <aside className="pb-8 lg:row-span-2 lg:pt-7">
        <div className="lg:sticky lg:top-24">{booking}</div>
      </aside>
      <div>{rest}</div>
    </div>
  );
}

export function ProfileSection({
  title,
  first = false,
  children,
}: {
  title: string;
  first?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={cn("py-8", !first && "border-t border-slate-200")}>
      <h2 className="mb-4 text-2xl font-black text-[var(--color-secondary-700)]">{title}</h2>
      {children}
    </section>
  );
}
