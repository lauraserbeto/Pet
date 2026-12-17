import { useEffect, useState } from "react";
import { useParams } from "react-router";
import {
  Camera,
  Clock,
  MapPin,
  MessageCircle,
  PawPrint,
  Phone,
  Shield,
  Sun,
  TreePine,
  Waves,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import { ImageWithFallback } from "../app/components/figma/ImageWithFallback";
import {
  BookingCard,
  MobileBookingBar,
  ServiceOptions,
  useBookingChoice,
  type PublicService,
} from "../components/partner/booking";
import {
  PhotoGallery,
  ProfileLayout,
  ProfileSection,
  ProfileTopBar,
  pageContainer,
} from "../components/partner/profile";
import { ResourceLoadError } from "../components/ResourceLoadError";
import { RatingBadge } from "../components/reviews/RatingBadge";
import { ReviewsPanel } from "../components/reviews/ReviewsPanel";
import { Button } from "../components/ui/button";
import { HamsterLoader } from "../components/ui/HamsterLoader";
import { isMissingResourceError } from "../lib/httpClient";
import { groupOperatingHours } from "../lib/operatingHours";
import { providerService, type ProviderDetails } from "../lib/services/providerService";
import { publicServices } from "../lib/publicServices";

type Hotel = {
  id: string;
  name: string;
  logo?: string;
  images: string[];
  location: string;
  phone: string | null;
  description: string;
  services: PublicService[];
  animals: string | null;
  amenities: string[];
  hours: unknown;
  policies: string[];
  paymentPolicy?: string;
  rating_avg: ProviderDetails["rating_avg"];
  rating_count: ProviderDetails["rating_count"];
};

const AMENITY_ICONS: [match: string, icon: LucideIcon][] = [
  ["wi", Wifi],
  ["verde", TreePine],
  ["superv", Shield],
  ["piscina", Waves],
  ["webcam", Camera],
  ["day", Sun],
];
const amenityIcon = (label: string) =>
  AMENITY_ICONS.find(([match]) => label.toLowerCase().includes(match))?.[1] ?? PawPrint;

function readPolicies(value?: string): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return (Array.isArray(parsed) ? parsed : [value]).map(String).filter((item) => item.trim());
  } catch {
    return value.split("\n").filter((line) => line.trim());
  }
}

function describeAnimals(allowed: string[]): string | null {
  if (allowed.length === 0) return null;
  const any = allowed.includes("Sem restrição");
  const dogs = any || allowed.includes("Cachorro");
  const cats = any || allowed.includes("Gato");
  if (dogs && cats) return "Aceita cães e gatos";
  return dogs ? "Aceita só cães" : cats ? "Aceita só gatos" : null;
}

function toHotel(data: ProviderDetails): Hotel {
  const gallery = Array.isArray(data.gallery_images) ? data.gallery_images : [];
  const avatar = data.user?.avatar_url;
  return {
    id: data.id,
    name: data.business_name || data.user?.full_name || "Hotel",
    logo: avatar,
    images: gallery.length > 0 ? gallery : avatar ? [avatar] : [],
    location: [data.address_line, data.city, data.state].filter(Boolean).join(", "),
    phone: data.phone || null,
    description: data.description || "Descrição não informada.",
    services: publicServices(data.services),
    animals: describeAnimals(Array.isArray(data.allowed_animals) ? data.allowed_animals : []),
    amenities: Array.isArray(data.amenities) ? data.amenities : [],
    hours: data.operating_hours,
    policies: readPolicies(data.rules_policies),
    paymentPolicy: data.payment_policy,
    rating_avg: data.rating_avg,
    rating_count: data.rating_count,
  };
}

export function HotelDetailsPage() {
  const { id } = useParams();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!id) {
      setError("Identificador do hotel não informado.");
      setNotFound(true);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    setNotFound(false);
    setHotel(null);
    providerService
      .fetchProviderDetails(id)
      .then((data) => !cancelled && setHotel(toHotel(data)))
      .catch((err) => {
        if (cancelled) return;
        // 404/ID inválido é "não encontrado"; o resto é falha com nova tentativa (E-31).
        setNotFound(isMissingResourceError(err));
        setError(
          err instanceof Error ? err.message : "Não foi possível carregar os dados do hotel."
        );
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id, attempt]);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <HamsterLoader size="sm" message="Carregando detalhes do hotel..." />
      </div>
    );
  }
  if (!hotel || !id) {
    return (
      <ResourceLoadError
        notFound={notFound}
        notFoundTitle="Hotel não encontrado"
        errorTitle="Não foi possível carregar o hotel"
        message={error}
        onRetry={() => setAttempt((value) => value + 1)}
        backTo="/hotels"
        backLabel="Voltar para os hotéis"
      />
    );
  }
  return <HotelProfile key={id} id={id} hotel={hotel} />;
}

function HotelProfile({ id, hotel }: { id: string; hotel: Hotel }) {
  const booking = useBookingChoice(id, hotel.services, hotel.hours);
  const hours = groupOperatingHours(hotel.hours);
  const digits = hotel.phone?.replace(/\D/g, "");
  const facts: [LucideIcon, string | null][] = [
    [MapPin, hotel.location || null],
    [PawPrint, hotel.animals],
    [Clock, hours.length === 1 ? `${hours[0].days}, ${hours[0].hours}` : null],
  ];

  return (
    <div className="bg-white pb-28 text-slate-700 lg:pb-16">
      <div className={pageContainer}>
        <ProfileTopBar backTo="/hotels" backLabel="Voltar para Hotéis" kind="HOTEL" id={id} />
        <PhotoGallery images={hotel.images} name={hotel.name} />

        <ProfileLayout
          main={
            <>
              <header className="flex items-start gap-4 pt-7 sm:gap-5">
                <div className="flex h-18 w-18 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-[var(--color-secondary-50)] sm:h-26 sm:w-26 sm:rounded-3xl">
                  {hotel.logo ? (
                    <ImageWithFallback
                      src={hotel.logo}
                      alt={`Logo de ${hotel.name}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <PawPrint
                      className="h-9 w-9 text-[var(--color-secondary-300)]"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <h1 className="break-words text-3xl font-black leading-tight text-[var(--color-secondary-700)] sm:text-[2.6rem]">
                    {hotel.name}
                  </h1>
                  <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5">
                    <RatingBadge rating_avg={hotel.rating_avg} rating_count={hotel.rating_count} />
                    {facts.map(
                      ([Icon, text]) =>
                        text && (
                          <span key={text} className="inline-flex items-center gap-1.5">
                            <Icon
                              className="h-[18px] w-[18px] shrink-0 text-[var(--color-primary-600)]"
                              aria-hidden="true"
                            />
                            {text}
                          </span>
                        )
                    )}
                  </div>
                </div>
              </header>
              <ProfileSection title="Sobre o hotel" first>
                <p className="max-w-2xl whitespace-pre-wrap text-[17px] leading-relaxed">
                  {hotel.description}
                </p>
              </ProfileSection>
              <ProfileSection title="Escolha o serviço">
                <ServiceOptions
                  services={hotel.services}
                  booking={booking}
                  emptyText="Este hotel não tem serviços ativos no momento."
                />
              </ProfileSection>
            </>
          }
          booking={
            <BookingCard booking={booking} partner="hotel" paymentPolicy={hotel.paymentPolicy}>
              {digits && (
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Button asChild variant="outline" className="text-[var(--color-secondary-700)]">
                    <a href={`tel:${digits}`}>
                      <Phone className="mr-2 h-4 w-4" aria-hidden="true" />
                      Ligar
                    </a>
                  </Button>
                  <Button asChild variant="outline" className="text-[var(--color-secondary-700)]">
                    <a href={`https://wa.me/55${digits}`} target="_blank" rel="noreferrer">
                      <MessageCircle className="mr-2 h-4 w-4" aria-hidden="true" />
                      WhatsApp
                    </a>
                  </Button>
                </div>
              )}
            </BookingCard>
          }
          rest={
            <>
              {hotel.amenities.length > 0 && (
                <ProfileSection title="Comodidades">
                  <ul className="grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-3">
                    {hotel.amenities.map((label) => {
                      const Icon = amenityIcon(label);
                      return (
                        <li key={label} className="flex items-center gap-3 font-medium">
                          <Icon
                            className="h-6 w-6 shrink-0 text-[var(--color-primary-600)]"
                            aria-hidden="true"
                          />
                          {label}
                        </li>
                      );
                    })}
                  </ul>
                </ProfileSection>
              )}
              {(hours.length > 0 || hotel.policies.length > 0) && (
                <section className="grid gap-8 border-t border-slate-200 py-8 sm:grid-cols-2">
                  {hours.length > 0 && (
                    <div>
                      <h2 className="mb-2 text-xl font-extrabold text-[var(--color-secondary-700)]">
                        Horário
                      </h2>
                      <dl>
                        {hours.map((row) => (
                          <div key={row.days} className="flex justify-between gap-4 py-1">
                            <dt>{row.days}</dt>
                            <dd className="font-semibold text-slate-900">{row.hours}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                  {hotel.policies.length > 0 && (
                    <div>
                      <h2 className="mb-2 text-xl font-extrabold text-[var(--color-secondary-700)]">
                        Regras da hospedagem
                      </h2>
                      <ul className="list-disc space-y-1.5 pl-5 marker:text-[var(--color-primary-500)]">
                        {hotel.policies.map((policy) => (
                          <li key={policy}>{policy}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              )}
              <div className="pt-2">
                <ReviewsPanel target={{ provider_id: id }} />
              </div>
            </>
          }
        />
      </div>
      <MobileBookingBar booking={booking} partner="hotel" />
    </div>
  );
}
