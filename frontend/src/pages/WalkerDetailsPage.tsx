import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { motion } from "motion/react";
import { CircleCheck, MapPin, PawPrint, ShieldCheck } from "lucide-react";
import { ImageWithFallback } from "../app/components/figma/ImageWithFallback";
import {
  BookingCard,
  MobileBookingBar,
  ServiceOptions,
  useBookingChoice,
  type PublicService,
} from "../components/partner/booking";
import {
  ProfileLayout,
  ProfileSection,
  ProfileTopBar,
  pageContainer,
} from "../components/partner/profile";
import { EASE } from "../components/institutional/styles";
import { ResourceLoadError } from "../components/ResourceLoadError";
import { RatingBadge } from "../components/reviews/RatingBadge";
import { ReviewsPanel } from "../components/reviews/ReviewsPanel";
import { HamsterLoader } from "../components/ui/HamsterLoader";
import { isApprovedProviderStatus } from "../lib/constants/providerStatus";
import { isMissingResourceError } from "../lib/httpClient";
import { publicServices } from "../lib/publicServices";
import { groupOperatingHours } from "../lib/operatingHours";
import { providerService, type ProviderDetails } from "../lib/services/providerService";

type Sitter = {
  name: string;
  image: string | null;
  location: string;
  description: string | null;
  roles: string[];
  highlights: string[];
  approved: boolean;
  services: PublicService[];
  paymentPolicy?: string;
  hours: unknown;
  rating_avg: ProviderDetails["rating_avg"];
  rating_count: ProviderDetails["rating_count"];
};

const list = (value: unknown): string[] => (Array.isArray(value) ? value : []);

function toSitter(data: ProviderDetails): Sitter {
  return {
    name: data.business_name || data.user?.full_name || "Profissional",
    image: data.user?.avatar_url || null,
    location: [data.city, data.state].filter(Boolean).join(", "),
    description: data.description || null,
    roles: list(data.sitter_roles),
    highlights: list(data.highlights),
    approved: isApprovedProviderStatus(data.status),
    services: publicServices(data.services),
    paymentPolicy: data.payment_policy,
    hours: data.operating_hours,
    rating_avg: data.rating_avg,
    rating_count: data.rating_count,
  };
}

const STEPS = [
  { title: "Você solicita", text: "Escolha serviço, pet, data e horário." },
  { title: "O pet sitter confirma", text: "Você acompanha em Meus Agendamentos." },
  { title: "Depois, você avalia", text: "Sua nota ajuda outros tutores." },
];

export function WalkerDetailsPage() {
  const { id } = useParams();
  const [sitter, setSitter] = useState<Sitter | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!id) {
      setError("Identificador do profissional não informado.");
      setNotFound(true);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    setNotFound(false);
    setSitter(null);
    providerService
      .fetchProviderDetails(id)
      .then((data) => !cancelled && setSitter(toSitter(data)))
      .catch((err) => {
        if (cancelled) return;
        // 404/ID inválido é "não encontrado"; o resto é falha com nova tentativa (E-31).
        setNotFound(isMissingResourceError(err));
        setError(
          err instanceof Error ? err.message : "Não foi possível carregar os dados do profissional."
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
        <HamsterLoader size="sm" message="Carregando perfil..." />
      </div>
    );
  }
  if (!sitter || !id) {
    return (
      <ResourceLoadError
        notFound={notFound}
        notFoundTitle="Profissional não encontrado"
        errorTitle="Não foi possível carregar o profissional"
        message={error}
        onRetry={() => setAttempt((value) => value + 1)}
        backTo="/walkers"
        backLabel="Voltar para os Pet Sitters"
      />
    );
  }
  return <SitterProfile key={id} id={id} sitter={sitter} />;
}

function SitterProfile({ id, sitter }: { id: string; sitter: Sitter }) {
  const booking = useBookingChoice(id, sitter.services, sitter.hours);
  const hours = groupOperatingHours(sitter.hours);

  return (
    <div className="bg-white pb-28 text-slate-700 lg:pb-16">
      <div className={pageContainer}>
        <ProfileTopBar
          backTo="/walkers"
          backLabel="Voltar para Pet Sitters"
          kind="SITTER"
          id={id}
        />

        <header className="relative grid items-center gap-6 overflow-hidden rounded-3xl bg-[var(--color-secondary-200)] p-6 sm:grid-cols-[1fr_auto] sm:p-10">
          <motion.div
            aria-hidden="true"
            initial={{ scale: 0.7 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1, ease: EASE }}
            className="absolute -right-16 top-1/2 hidden aspect-square w-[440px] -translate-y-1/2 rounded-full bg-[var(--color-secondary-50)] sm:block"
          />
          <div className="relative order-last sm:order-none">
            <h1 className="break-words text-4xl font-black leading-tight text-[var(--color-secondary-700)] sm:text-5xl">
              {sitter.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5">
              <RatingBadge rating_avg={sitter.rating_avg} rating_count={sitter.rating_count} />
              {sitter.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  {sitter.location}
                </span>
              )}
            </div>
            {sitter.roles.length > 0 && (
              <ul aria-label="Especialidades" className="mt-5 flex flex-wrap gap-2">
                {sitter.roles.map((role) => (
                  <li
                    key={role}
                    className="rounded-full bg-white px-4 py-1.5 text-[15px] font-semibold text-[var(--color-secondary-700)]"
                  >
                    {role}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="relative flex h-48 w-48 items-center justify-center overflow-hidden rounded-[2rem] border-4 border-white bg-white sm:mr-6 sm:h-64 sm:w-64">
            {sitter.image ? (
              <ImageWithFallback
                src={sitter.image}
                alt={`Foto de ${sitter.name}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <PawPrint
                className="h-16 w-16 text-[var(--color-secondary-300)]"
                aria-hidden="true"
              />
            )}
          </div>
        </header>

        <ProfileLayout
          main={
            <>
              <ProfileSection title="Sobre" first>
                <p className="max-w-2xl whitespace-pre-wrap text-[17px] leading-relaxed">
                  {sitter.description || "Nenhuma descrição informada pelo profissional."}
                </p>
                {sitter.highlights.length > 0 && (
                  <ul className="mt-5 grid gap-x-5 gap-y-3 sm:grid-cols-2">
                    {sitter.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-3 font-medium">
                        <CircleCheck
                          className="h-5 w-5 shrink-0 text-[var(--color-primary-600)]"
                          aria-hidden="true"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
                {sitter.approved && (
                  <div className="mt-7 flex gap-4 rounded-2xl bg-[var(--color-secondary-50)] p-5">
                    <ShieldCheck
                      className="h-8 w-8 shrink-0 text-[var(--color-secondary-500)]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-bold text-slate-900">Aprovado pelo Pet+</p>
                      <p>
                        A equipe analisou o cadastro e o questionário de experiência antes de
                        publicar este perfil.
                      </p>
                    </div>
                  </div>
                )}
              </ProfileSection>
              <ProfileSection title="Escolha o serviço">
                <ServiceOptions
                  services={sitter.services}
                  booking={booking}
                  emptyText="Este profissional ainda não tem serviços ativos."
                />
              </ProfileSection>
              {hours.length > 0 && (
                <ProfileSection title="Horário de atendimento">
                  <dl className="max-w-md space-y-2 text-[17px]">
                    {hours.map((row) => (
                      <div key={row.days} className="flex justify-between gap-4">
                        <dt>{row.days}</dt>
                        <dd className="font-semibold text-slate-900">{row.hours}</dd>
                      </div>
                    ))}
                  </dl>
                </ProfileSection>
              )}
            </>
          }
          booking={
            <BookingCard booking={booking} partner="sitter" paymentPolicy={sitter.paymentPolicy}>
              <p className="mt-3 text-sm text-slate-600">
                O telefone e o endereço do profissional não são públicos.
              </p>
            </BookingCard>
          }
          rest={
            <>
              <ProfileSection title="Como funciona">
                <ol className="grid gap-6 sm:grid-cols-3">
                  {STEPS.map((step) => (
                    <li
                      key={step.title}
                      className="border-t-4 border-[var(--color-primary-500)] pt-3"
                    >
                      <h3 className="text-lg font-extrabold text-[var(--color-secondary-700)]">
                        {step.title}
                      </h3>
                      <p className="mt-1">{step.text}</p>
                    </li>
                  ))}
                </ol>
              </ProfileSection>
              <ReviewsPanel target={{ provider_id: id }} />
            </>
          }
        />
      </div>
      <MobileBookingBar booking={booking} partner="sitter" />
    </div>
  );
}
