import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { Link, useBlocker, useSearchParams } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  Check,
  ExternalLink,
  ImageIcon,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { HoursEditor } from "../../components/dashboard/HoursEditor";
import { ProfilePreview } from "../../components/dashboard/ProfilePreview";
import { Button } from "../../components/ui/button";
import { FormField, RequiredMark, RequiredNote, fieldState } from "../../components/ui/form-field";
import { HamsterLoader } from "../../components/ui/HamsterLoader";
import { Input } from "../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { Textarea } from "../../components/ui/textarea";
import { useCepLookup } from "../../lib/hooks/useCepLookup";
import { completenessQueryKey, useCompleteness } from "../../lib/hooks/useCompleteness";
import { useServices } from "../../lib/hooks/useServices";
import { recommendedFieldLabel } from "../../lib/profileCompleteness";
import { providerService } from "../../lib/services/providerService";
import { BILLING_UNIT_LABELS } from "../../lib/services/serviceService";
import {
  GALLERY_MAX_IMAGES,
  acceptAttribute,
  readFileAsDataUrl,
  validateImageFile,
} from "../../lib/utils/imageUpload";
import { formatCep, formatMoney, formatPhone } from "../../lib/utils/masks";
import {
  DAYS,
  LIMITS,
  ROLE,
  UF_LIST,
  validatePublicProfile,
  type OperatingHours,
  type ProfileErrors,
  type PublicProfileForm,
} from "../../lib/validation/publicProfile";
import { cn } from "../../lib/utils";

/**
 * Perfil público do parceiro: formulário em uma página e prévia ao lado.
 *
 * "Diária base" e "valor por hora" saíram daqui: eram obrigatórios e nenhuma
 * tela do tutor os mostra. O preço que o tutor vê é o dos serviços.
 */

const HOTEL_AMENITIES = ["Wi fi", "Área Verde", "Supervisão 24h", "Piscina", "Webcam", "DayCare"];
const ANY_ANIMAL = "Sem restrição";
const HOTEL_ANIMALS = ["Cachorro", "Gato", ANY_ANIMAL];
const SITTER_HIGHLIGHTS = [
  "Certificado profissional",
  "Envia fotos e vídeos",
  "Aceita todos os portes",
  "Disponível finais de semana",
];
const SITTER_ROLES = ["Pet Sitter", "Dog Walker", "Médico Veterinário"];

const DEFAULT_HOURS: OperatingHours = Object.fromEntries(
  DAYS.map((day) => [day.id, { open: day.id !== "sun", start: "08:00", end: "18:00" }])
);
const EMPTY: PublicProfileForm = {
  business_name: "",
  phone: "",
  description: "",
  zip_code: "",
  address_line: "",
  city: "",
  state: "",
  avatar_url: "",
  operating_hours: DEFAULT_HOURS,
  allowed_animals: [],
  amenities: [],
  gallery_images: [],
  rules_policies: [],
  highlights: [],
  sitter_roles: [],
};

// Ordem dos campos na tela: o primeiro com erro recebe o foco ao salvar.
const FIELD_ORDER: (keyof PublicProfileForm)[] = [
  "avatar_url",
  "business_name",
  "description",
  "phone",
  "zip_code",
  "address_line",
  "city",
  "state",
  "allowed_animals",
  "sitter_roles",
  "operating_hours",
];

/** `?aba=` do aviso do painel → seção desta tela. */
const SECTIONS: Record<string, string> = {
  geral: "perfil-identidade",
  localizacao: "perfil-contato",
  operacao: "perfil-atendimento",
  galeria: "perfil-fotos",
};

const parseJson = (value: unknown, fallback: unknown) => {
  if (typeof value !== "string") return value ?? fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

function readRules(value: unknown): string[] {
  const parsed = parseJson(value, typeof value === "string" ? value.split("\n") : []);
  return (Array.isArray(parsed) ? parsed : [parsed]).map(String).filter((rule) => rule.trim());
}

/** Strings por igualdade; listas item a item, sem serializar fotos a cada tecla. */
function isEqual(a: PublicProfileForm, b: PublicProfileForm) {
  return (Object.keys(a) as (keyof PublicProfileForm)[]).every((key) => {
    const x = a[key];
    const y = b[key];
    if (x === y) return true;
    if (Array.isArray(x) && Array.isArray(y))
      return x.length === y.length && x.every((item, index) => item === y[index]);
    return key === "operating_hours" && JSON.stringify(x) === JSON.stringify(y);
  });
}

/**
 * Leva até um elemento rolando só a área de conteúdo do painel.
 * `scrollIntoView` também rolava a moldura e cortava o topo do menu.
 */
function scrollToElement(element: HTMLElement, offset: number) {
  const area = element.closest("main");
  if (!area) return element.scrollIntoView();
  const top = element.getBoundingClientRect().top - area.getBoundingClientRect().top;
  const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  area.scrollTo({ top: area.scrollTop + top - offset, behavior: calm ? "auto" : "smooth" });
}

function goTo(id: string) {
  const element = document.getElementById(id);
  if (!element) return;
  scrollToElement(element, 120);
  element.focus({ preventScroll: true });
}

export function PublicProfile() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<PublicProfileForm>(EMPTY);
  const [saved, setSaved] = useState<PublicProfileForm | null>(null);
  const [provider, setProvider] = useState<{ id: string; role?: number } | null>(null);
  const [touched, setTouched] = useState<Partial<Record<keyof PublicProfileForm, boolean>>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const avatarInput = useRef<HTMLInputElement>(null);
  const { isFetchingCep, lookupCep } = useCepLookup();

  const role = provider?.role;
  const isHotel = role === ROLE.HOTEL;
  const isSitter = role === ROLE.SITTER;
  const isStore = role === ROLE.STORE;
  const { data: completeness } = useCompleteness(isHotel || isSitter);

  const errors = validatePublicProfile(form, role);
  const errorOf = (field: keyof PublicProfileForm) => (touched[field] ? errors[field] : undefined);
  const isDirty = saved !== null && !isEqual(form, saved);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setLoadError(false);
    providerService
      .fetchMe()
      .then((data) => {
        if (cancelled) return;
        const hours = parseJson(data.operating_hours, null) as OperatingHours | null;
        const loaded: PublicProfileForm = {
          business_name: data.business_name || "",
          phone: formatPhone(data.phone || ""),
          description: data.description || "",
          zip_code: formatCep(data.zip_code || ""),
          address_line: data.address_line || "",
          city: data.city || "",
          state: (data.state || "").toUpperCase(),
          avatar_url: data.user?.avatar_url || "",
          operating_hours:
            hours && typeof hours === "object" ? { ...DEFAULT_HOURS, ...hours } : DEFAULT_HOURS,
          allowed_animals: data.allowed_animals || [],
          amenities: data.amenities || [],
          gallery_images: data.gallery_images || [],
          rules_policies: readRules(data.rules_policies),
          highlights: data.highlights || [],
          sitter_roles: data.sitter_roles || [],
        };
        setForm(loaded);
        setSaved(loaded);
        setProvider({ id: data.id, role: data.user?.role_id });
      })
      .catch(() => !cancelled && setLoadError(true))
      .finally(() => !cancelled && setIsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  // O aviso do painel manda para a seção do campo que falta.
  const [searchParams] = useSearchParams();
  const section = SECTIONS[searchParams.get("aba") ?? ""];
  useEffect(() => {
    const element = !isLoading && section ? document.getElementById(section) : null;
    if (element) scrollToElement(element, 16);
  }, [isLoading, section]);

  // Sair com alteração pendente pede confirmação, dentro do app e ao fechar a aba.
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty && !isSaving && currentLocation.pathname !== nextLocation.pathname
  );
  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const set = <K extends keyof PublicProfileForm>(field: K, value: PublicProfileForm[K]) =>
    setForm((current) => ({ ...current, [field]: value }));
  const touch = (field: keyof PublicProfileForm) =>
    setTouched((current) => ({ ...current, [field]: true }));
  const toggle = (
    field: "allowed_animals" | "amenities" | "highlights" | "sitter_roles",
    item: string
  ) => {
    touch(field);
    setForm((current) => {
      const list = current[field];
      if (list.includes(item)) return { ...current, [field]: list.filter((x) => x !== item) };
      // "Sem restrição" já inclui os demais: marcar um desmarca o outro.
      if (item === ANY_ANIMAL) return { ...current, [field]: [item] };
      return { ...current, [field]: [...list.filter((x) => x !== ANY_ANIMAL), item] };
    });
  };

  const changeCep = async (value: string) => {
    const masked = formatCep(value);
    set("zip_code", masked);
    if (masked.length !== 9 || masked === form.zip_code) return;
    const found = await lookupCep(masked);
    if (!found) return;
    setForm((current) => ({
      ...current,
      address_line: found.address_line || current.address_line,
      city: found.city || current.city,
      state: found.state || current.state,
    }));
  };

  const changeAvatar = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const error = validateImageFile(file);
    if (error) {
      toast.error(error);
      return;
    }
    set("avatar_url", await readFileAsDataUrl(file));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSaving || !saved) return;
    const firstInvalid = FIELD_ORDER.find((field) => errors[field]);
    if (firstInvalid) {
      setTouched(Object.fromEntries(FIELD_ORDER.map((field) => [field, true])));
      // Espera o erro aparecer na tela antes de levar o foco até ele.
      requestAnimationFrame(() => goTo(firstInvalid));
      return;
    }

    setIsSaving(true);
    const name = form.business_name.trim();
    const next = { ...form, business_name: name, description: form.description.trim() };
    try {
      // O nome é dado da conta: a rota do perfil público o ignora.
      if (name !== saved.business_name) await providerService.updateMe({ business_name: name });
      const { business_name: _name, avatar_url, gallery_images, ...fields } = next;
      await providerService.updatePublicProfile({
        ...fields,
        // Imagens só vão quando mudaram (E-03): são megabytes de base64.
        ...(avatar_url !== saved.avatar_url ? { avatar_url } : {}),
        ...(gallery_images !== saved.gallery_images ? { gallery_images } : {}),
      });
      setForm(next);
      setSaved(next);
      setTouched({});
      await queryClient.invalidateQueries({ queryKey: completenessQueryKey });
      toast.success("Perfil público atualizado.");
    } catch (err) {
      toast.error(err instanceof Error && err.message ? err.message : "Erro ao salvar perfil.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <HamsterLoader size="sm" message="Carregando perfil público..." />
      </div>
    );
  }
  if (loadError || !provider) {
    return (
      <div role="alert" className="space-y-4 rounded-2xl bg-white px-4 py-16 text-center">
        <p>Não foi possível carregar seu perfil público.</p>
        <Button onClick={() => setAttempt((value) => value + 1)}>Tentar novamente</Button>
      </div>
    );
  }

  const publicPath = `${isHotel ? "/hotels" : isSitter ? "/walkers" : "/store"}/${provider.id}`;
  const addressHint = "Inclua o número.";

  return (
    <div className="pb-4">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-[var(--color-secondary-900)]">
            Meu Perfil Público
          </h2>
          <p className="mt-1 text-slate-600">O que você muda aqui aparece na prévia na hora.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant="outline"
            className="xl:hidden"
            onClick={() => goTo("perfil-previa")}
          >
            Ver prévia
          </Button>
          {(isStore || completeness?.isComplete) && (
            <Button asChild variant="outline">
              <a href={publicPath} target="_blank" rel="noreferrer">
                Ver como o tutor vê
                <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
                <span className="sr-only"> (abre em outra aba)</span>
              </a>
            </Button>
          )}
        </div>
      </div>

      <form onSubmit={submit} noValidate>
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_23rem]">
          <div className="space-y-5">
            <RequiredNote />

            <Section
              id="perfil-identidade"
              title="Identidade"
              text="É a primeira coisa que o tutor vê."
            >
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-[var(--color-secondary-50)]">
                  {form.avatar_url ? (
                    <img
                      src={form.avatar_url}
                      alt="Foto de perfil"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageIcon
                      className="h-8 w-8 text-[var(--color-secondary-300)]"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium">
                    Foto de perfil
                    <RequiredMark />
                  </p>
                  <Button
                    id="avatar_url"
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-1.5"
                    aria-describedby="avatar_url-dica"
                    onClick={() => avatarInput.current?.click()}
                  >
                    {form.avatar_url ? "Trocar foto" : "Escolher foto"}
                  </Button>
                  <p
                    id="avatar_url-dica"
                    className={cn(
                      "mt-1.5 text-sm",
                      errorOf("avatar_url") ? "text-red-700" : "text-slate-600"
                    )}
                  >
                    {errorOf("avatar_url") ?? "JPEG, PNG ou WebP de até 2 MB."}
                  </p>
                  <input
                    ref={avatarInput}
                    type="file"
                    className="hidden"
                    accept={acceptAttribute()}
                    onChange={changeAvatar}
                    aria-label="Escolher foto de perfil"
                  />
                </div>
              </div>

              <FormField
                id="business_name"
                label="Nome do negócio"
                required
                error={errorOf("business_name")}
              >
                <Input
                  id="business_name"
                  maxLength={LIMITS.name}
                  placeholder={
                    isStore
                      ? "Ex.: Pet Shop Amigo Fiel"
                      : isHotel
                        ? "Ex.: Hotel Pet Feliz"
                        : "Ex.: Ana Passeios"
                  }
                  value={form.business_name}
                  onChange={(event) => set("business_name", event.target.value)}
                  onBlur={() => touch("business_name")}
                  {...fieldState("business_name", errorOf("business_name"))}
                />
              </FormField>

              <FormField
                id="description"
                label="Sobre o seu negócio"
                required
                error={errorOf("description")}
                hint="Conte o que faz diferença no cuidado com o pet."
              >
                <Textarea
                  id="description"
                  rows={5}
                  maxLength={LIMITS.description}
                  placeholder={
                    isStore
                      ? "Ex.: Rações, brinquedos e acessórios para cães e gatos, com entrega no bairro."
                      : "Ex.: Espaço com área verde, passeios todos os dias e fotos enviadas durante a estadia."
                  }
                  value={form.description}
                  onChange={(event) => set("description", event.target.value)}
                  onBlur={() => touch("description")}
                  {...fieldState("description", errorOf("description"), "dica")}
                />
              </FormField>
            </Section>

            <Section
              id="perfil-contato"
              title="Contato e endereço"
              text={
                isSitter
                  ? "Para o tutor aparece só a cidade. O endereço e o telefone ficam protegidos."
                  : "Digite o CEP e nós preenchemos o resto."
              }
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField id="phone" label="Telefone comercial" required error={errorOf("phone")}>
                  <Input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="(62) 99999-0000"
                    value={form.phone}
                    onChange={(event) => set("phone", formatPhone(event.target.value))}
                    onBlur={() => touch("phone")}
                    {...fieldState("phone", errorOf("phone"))}
                  />
                </FormField>
                <FormField
                  id="zip_code"
                  label="CEP"
                  required
                  error={errorOf("zip_code")}
                  hint={isFetchingCep ? "Buscando endereço..." : undefined}
                >
                  <Input
                    id="zip_code"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    placeholder="74000-000"
                    value={form.zip_code}
                    onChange={(event) => void changeCep(event.target.value)}
                    onBlur={() => touch("zip_code")}
                    {...fieldState(
                      "zip_code",
                      errorOf("zip_code"),
                      isFetchingCep ? "dica" : undefined
                    )}
                  />
                </FormField>
                <FormField
                  id="address_line"
                  label="Endereço"
                  required
                  error={errorOf("address_line")}
                  hint={addressHint}
                  className="sm:col-span-2"
                >
                  <Input
                    id="address_line"
                    autoComplete="street-address"
                    maxLength={LIMITS.address}
                    placeholder="Ex.: Rua das Flores, 123, Centro"
                    value={form.address_line}
                    onChange={(event) => set("address_line", event.target.value)}
                    onBlur={() => touch("address_line")}
                    {...fieldState("address_line", errorOf("address_line"), addressHint)}
                  />
                </FormField>
                <FormField id="city" label="Cidade" required error={errorOf("city")}>
                  <Input
                    id="city"
                    maxLength={LIMITS.city}
                    placeholder="Ex.: Goiânia"
                    value={form.city}
                    onChange={(event) => set("city", event.target.value)}
                    onBlur={() => touch("city")}
                    {...fieldState("city", errorOf("city"))}
                  />
                </FormField>
                <FormField id="state" label="Estado" required error={errorOf("state")}>
                  <Select
                    value={form.state}
                    // O Radix avisa "" ao sincronizar o campo escondido: não é escolha.
                    onValueChange={(value) => value && set("state", value)}
                  >
                    <SelectTrigger id="state" {...fieldState("state", errorOf("state"))}>
                      <SelectValue placeholder="Escolha o estado" />
                    </SelectTrigger>
                    <SelectContent>
                      {UF_LIST.map((uf) => (
                        <SelectItem key={uf} value={uf}>
                          {uf}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
              </div>
            </Section>

            {isHotel && (
              <Section
                id="perfil-fotos"
                title="Fotos do espaço"
                text={`A primeira foto é a capa. É preciso ter pelo menos uma para aparecer na vitrine; o máximo é ${GALLERY_MAX_IMAGES}.`}
              >
                <Gallery
                  images={form.gallery_images}
                  onChange={(images) => set("gallery_images", images)}
                />
              </Section>
            )}

            <Section
              id="perfil-atendimento"
              title="Atendimento"
              text="Marque o que vale para o seu negócio."
            >
              {isHotel && (
                <Options
                  id="allowed_animals"
                  label="Animais aceitos"
                  required
                  error={errorOf("allowed_animals")}
                  options={HOTEL_ANIMALS}
                  selected={form.allowed_animals}
                  onToggle={(item) => toggle("allowed_animals", item)}
                />
              )}
              {isSitter && (
                <Options
                  id="sitter_roles"
                  label="Especialidades"
                  required
                  error={errorOf("sitter_roles")}
                  options={SITTER_ROLES}
                  selected={form.sitter_roles}
                  onToggle={(item) => toggle("sitter_roles", item)}
                />
              )}
              {isHotel && (
                <Options
                  id="amenities"
                  label="Comodidades"
                  options={HOTEL_AMENITIES}
                  selected={form.amenities}
                  onToggle={(item) => toggle("amenities", item)}
                />
              )}
              {isSitter && (
                <Options
                  id="highlights"
                  label="Destaques"
                  options={SITTER_HIGHLIGHTS}
                  selected={form.highlights}
                  onToggle={(item) => toggle("highlights", item)}
                />
              )}
              {(isHotel || isStore) && (
                <div
                  id="operating_hours"
                  tabIndex={-1}
                  role="group"
                  aria-labelledby="operating_hours-rotulo"
                  className="outline-none"
                >
                  <p id="operating_hours-rotulo" className="mb-2 text-sm font-semibold">
                    Horário de funcionamento
                    <RequiredMark />
                  </p>
                  <HoursEditor
                    value={form.operating_hours}
                    onChange={(hours) => {
                      touch("operating_hours");
                      set("operating_hours", hours);
                    }}
                  />
                  {errorOf("operating_hours") && (
                    <p role="alert" className="mt-2 text-sm text-red-700">
                      {errorOf("operating_hours")}
                    </p>
                  )}
                </div>
              )}
              {isHotel && (
                <Rules
                  rules={form.rules_policies}
                  onChange={(rules) => set("rules_policies", rules)}
                />
              )}
            </Section>

            {!isStore && <ServicesSection />}
          </div>

          <aside className="space-y-5 xl:sticky xl:top-0">
            <Checklist
              form={form}
              errors={errors}
              role={role}
              recommended={completeness?.recommendedFields}
            />
            <section
              id="perfil-previa"
              tabIndex={-1}
              className="rounded-2xl border border-slate-200 bg-white p-5 outline-none"
            >
              <h3 className="mb-3 text-xl font-extrabold text-[var(--color-secondary-900)]">
                Prévia
              </h3>
              <ProfilePreview form={form} role={role} />
            </section>
          </aside>
        </div>

        {isDirty && (
          <div
            role="region"
            aria-label="Alterações não salvas"
            className="sticky bottom-0 z-30 mt-5 flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_-10px_30px_-16px_rgb(16_41_60/0.35)] motion-safe:animate-in motion-safe:slide-in-from-bottom-4"
          >
            <p className="mr-auto font-semibold text-[var(--color-secondary-900)]">
              Você tem alterações não salvas.
            </p>
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              onClick={() => {
                if (saved) setForm(saved);
                setTouched({});
              }}
            >
              Descartar
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
              {isSaving ? "Salvando..." : "Salvar alterações"}
            </Button>
          </div>
        )}
      </form>

      <ConfirmDialog
        open={blocker.state === "blocked"}
        title="Sair sem salvar?"
        description="As alterações feitas no seu perfil público serão perdidas."
        cancelLabel="Continuar editando"
        confirmLabel="Sair sem salvar"
        destructive
        onCancel={() => blocker.reset?.()}
        onConfirm={() => blocker.proceed?.()}
      />
    </div>
  );
}

function Section({
  id,
  title,
  text,
  action,
  children,
}: {
  id: string;
  title: string;
  text: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-titulo`}
      className="scroll-mt-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3
            id={`${id}-titulo`}
            className="text-xl font-extrabold text-[var(--color-secondary-900)]"
          >
            {title}
          </h3>
          <p className="mt-0.5 text-sm text-slate-600">{text}</p>
        </div>
        {action}
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

/** Opções de marcar. O marcado é claro com ✓, sem fundo escuro. */
function Options({
  id,
  label,
  required = false,
  error,
  options,
  selected,
  onToggle,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  options: string[];
  selected: string[];
  onToggle: (item: string) => void;
}) {
  return (
    <div
      id={id}
      tabIndex={-1}
      role="group"
      aria-labelledby={`${id}-rotulo`}
      aria-describedby={error ? `${id}-erro` : undefined}
      className="outline-none"
    >
      <p id={`${id}-rotulo`} className="mb-2 text-sm font-semibold">
        {label}
        {required && <RequiredMark />}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              aria-pressed={checked}
              onClick={() => onToggle(option)}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-secondary-600)] focus-visible:ring-offset-2",
                checked
                  ? "border-[var(--color-primary-500)] bg-[var(--color-primary-100)] text-[var(--color-primary-800)]"
                  : "border-slate-300 bg-white text-slate-700 hover:border-[var(--color-primary-300)] hover:bg-[var(--color-primary-50)]"
              )}
            >
              {checked && <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />}
              {option}
            </button>
          );
        })}
      </div>
      {error && (
        <p id={`${id}-erro`} className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

function Gallery({ images, onChange }: { images: string[]; onChange: (images: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null);

  const add = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    const free = GALLERY_MAX_IMAGES - images.length;
    if (files.length > free) toast.error(`A galeria aceita no máximo ${GALLERY_MAX_IMAGES} fotos.`);
    const accepted = files.slice(0, free).filter((file) => {
      const error = validateImageFile(file);
      if (error) toast.error(error);
      return !error;
    });
    if (accepted.length)
      onChange([...images, ...(await Promise.all(accepted.map(readFileAsDataUrl)))]);
  };

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {images.map((image, index) => (
        <li
          key={`${index}-${image.slice(-24)}`}
          className="overflow-hidden rounded-xl border border-slate-200 bg-white"
        >
          <div className="relative aspect-[4/3]">
            <img src={image} alt={`Foto ${index + 1}`} className="h-full w-full object-cover" />
            {index === 0 && (
              <span className="absolute left-2 top-2 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-[var(--color-secondary-800)] shadow-sm">
                Capa
              </span>
            )}
          </div>
          <div className="flex min-h-11 items-center justify-between border-t border-slate-200 pl-3">
            {index === 0 ? (
              <span className="text-sm text-slate-600">Foto principal</span>
            ) : (
              <button
                type="button"
                onClick={() => onChange([image, ...images.filter((_, i) => i !== index)])}
                className="min-h-11 text-sm font-bold text-[var(--color-secondary-700)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-secondary-600)]"
              >
                Usar como capa
              </button>
            )}
            <button
              type="button"
              aria-label={`Remover foto ${index + 1}`}
              onClick={() => onChange(images.filter((_, i) => i !== index))}
              className="grid h-11 w-11 shrink-0 place-items-center text-slate-600 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-secondary-600)]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </li>
      ))}
      {images.length < GALLERY_MAX_IMAGES && (
        <li>
          <button
            id="gallery_images"
            type="button"
            onClick={() => input.current?.click()}
            className="flex h-full min-h-36 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[var(--color-secondary-300)] bg-[var(--color-secondary-50)] text-sm font-bold text-[var(--color-secondary-700)] transition-colors hover:border-[var(--color-secondary-500)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-secondary-600)]"
          >
            <ImagePlus className="h-6 w-6" aria-hidden="true" />
            Adicionar fotos
          </button>
          <input
            ref={input}
            type="file"
            multiple
            className="hidden"
            accept={acceptAttribute()}
            onChange={add}
            aria-label="Adicionar fotos à galeria"
          />
        </li>
      )}
    </ul>
  );
}

function Rules({ rules, onChange }: { rules: string[]; onChange: (rules: string[]) => void }) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  const add = () => {
    const rule = draft.trim();
    if (rule.length < 3) return setError("Escreva a regra antes de adicionar.");
    if (rules.some((item) => item.toLowerCase() === rule.toLowerCase()))
      return setError("Essa regra já está na lista.");
    onChange([...rules, rule]);
    setDraft("");
    setError("");
  };

  return (
    <FormField id="rule" label="Regras da hospedagem" error={error || undefined}>
      <div className="flex gap-2">
        <Input
          id="rule"
          maxLength={LIMITS.rule}
          placeholder="Ex.: Entrada a partir das 8h"
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setError("");
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            add();
          }}
          {...fieldState("rule", error || undefined, undefined, false)}
        />
        <Button type="button" variant="outline" onClick={add}>
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Adicionar
        </Button>
      </div>
      {rules.length > 0 && (
        <ul className="divide-y divide-slate-200 pt-1">
          {rules.map((rule, index) => (
            <li key={`${rule}-${index}`} className="flex items-center justify-between gap-3">
              <span className="min-w-0 break-words py-2 text-slate-800">{rule}</span>
              <button
                type="button"
                aria-label={`Remover regra: ${rule}`}
                onClick={() => onChange(rules.filter((_, i) => i !== index))}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-md text-slate-600 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-secondary-600)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </FormField>
  );
}

function ServicesSection() {
  const { services, isLoading } = useServices();
  return (
    <Section
      id="perfil-servicos"
      title="Serviços e preços"
      text="O preço que o tutor vê vem daqui."
      action={
        <Button
          asChild
          className="bg-[var(--color-secondary-100)] text-[var(--color-secondary-800)] shadow-none hover:bg-[var(--color-secondary-200)]"
        >
          <Link to={services.length ? "/dashboard/servicos" : "/dashboard/servicos?novo=1"}>
            {services.length ? (
              <Pencil className="mr-2 h-4 w-4" aria-hidden="true" />
            ) : (
              <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
            )}
            {services.length ? "Editar serviços" : "Cadastrar serviço"}
          </Link>
        </Button>
      }
    >
      {isLoading ? (
        <p className="text-sm text-slate-600">Carregando serviços...</p>
      ) : services.length === 0 ? (
        <p className="rounded-xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
          Nenhum serviço cadastrado. É preciso ter um para aparecer na vitrine.
        </p>
      ) : (
        <ul className="divide-y divide-slate-200 border-y border-slate-200">
          {services.map((service) => (
            <li key={service.id} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3">
              <span className="min-w-0 break-words text-slate-800">{service.name}</span>
              <span className="text-slate-600">
                <strong className="text-slate-900">{formatMoney(service.price)}</strong>{" "}
                {BILLING_UNIT_LABELS[service.billing_unit]}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

type ChecklistProps = {
  form: PublicProfileForm;
  errors: ProfileErrors;
  role?: number;
  recommended?: string[];
};

function Checklist(props: ChecklistProps) {
  return props.role === ROLE.STORE ? (
    <ChecklistCard {...props} hasService />
  ) : (
    <ServiceChecklist {...props} />
  );
}

function ServiceChecklist(props: ChecklistProps) {
  const { services, isLoading } = useServices();
  return (
    <ChecklistCard {...props} hasService={isLoading || services.some((item) => item.is_active)} />
  );
}

/** O que decide a vitrine, pela mesma regra de `profileCompleteness.js` na API. */
function ChecklistCard({
  form,
  errors,
  role,
  recommended = [],
  hasService,
}: ChecklistProps & { hasService: boolean }) {
  const items: { label: string; done: boolean; target?: string; to?: string }[] = [
    { label: "Descrição", done: !errors.description, target: "description" },
    { label: "Telefone", done: !errors.phone, target: "phone" },
    { label: "CEP", done: !errors.zip_code, target: "zip_code" },
    { label: "Cidade", done: !errors.city, target: "city" },
  ];
  if (role === ROLE.HOTEL)
    items.push({
      label: "Uma foto do espaço",
      done: form.gallery_images.length > 0,
      target: "gallery_images",
    });
  if (role === ROLE.SITTER)
    items.push({ label: "Uma especialidade", done: !errors.sitter_roles, target: "sitter_roles" });
  if (role !== ROLE.STORE)
    items.push({ label: "Um serviço ativo", done: hasService, to: "/dashboard/servicos?novo=1" });

  const missing = items.filter((item) => !item.done);
  const percent = Math.round(((items.length - missing.length) / items.length) * 100);
  const linkClass =
    "min-h-11 content-center rounded-md text-sm font-bold text-[var(--color-secondary-700)] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-secondary-600)]";

  return (
    <section className="rounded-2xl border border-[var(--color-primary-200)] bg-[var(--color-primary-50)] p-5">
      <h3 className="text-lg font-extrabold text-[var(--color-secondary-900)]">
        {missing.length === 0
          ? "Tudo pronto para a vitrine"
          : missing.length === 1
            ? "Falta 1 item para aparecer na vitrine"
            : `Faltam ${missing.length} itens para aparecer na vitrine`}
      </h3>
      <div
        role="progressbar"
        aria-label="Perfil preenchido"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-3 h-2.5 overflow-hidden rounded-full bg-white"
      >
        <div
          className="h-full rounded-full bg-[var(--color-primary-500)] transition-[width] duration-500 ease-out motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
      {missing.length > 0 ? (
        <ul className="mt-2">
          {missing.map((item) => (
            <li key={item.label} className="flex items-center justify-between gap-3">
              <span className="text-slate-800">{item.label}</span>
              {item.to ? (
                <Link to={item.to} className={linkClass}>
                  Cadastrar
                </Link>
              ) : (
                <button type="button" onClick={() => goTo(item.target!)} className={linkClass}>
                  Preencher
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        recommended.length > 0 && (
          <p className="mt-3 text-sm text-slate-700">
            Para atrair mais tutores, adicione: {recommended.map(recommendedFieldLabel).join(", ")}.
          </p>
        )
      )}
    </section>
  );
}
