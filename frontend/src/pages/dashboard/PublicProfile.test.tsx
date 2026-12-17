import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { toast } from "sonner";
import { PublicProfile } from "./PublicProfile";
import { providerService } from "../../lib/services/providerService";
import { serviceService, type Service } from "../../lib/services/serviceService";

vi.mock("../../contexts/AuthContext", () => ({
  useAuth: () => ({ token: "fake-token" }),
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

// Perfil de hotel já completo: o salvamento passa pela validação da tela.
const perfilHotel = {
  id: "h1",
  business_name: "Hotel Patinhas",
  phone: "(11) 99999-0000",
  description: "Hospedagem com área verde",
  zip_code: "01001-000",
  address_line: "Rua A, 10",
  city: "São Paulo",
  state: "SP",
  allowed_animals: ["Cachorro"],
  gallery_images: ["https://cdn.petplus.test/g1.png"],
  user: { role_id: 3, avatar_url: "https://cdn.petplus.test/avatar.png" },
};

const servico: Service = {
  id: "s1",
  provider_id: "h1",
  name: "Hospedagem",
  category: "BOARDING",
  description: null,
  price: 120,
  duration_minutes: null,
  billing_unit: "DIARIA",
  is_active: true,
  created_at: "2026-10-13T12:00:00Z",
};

const renderTela = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  // O aviso de saída sem salvar (useBlocker) exige um roteador de dados.
  const router = createMemoryRouter([{ path: "*", element: <PublicProfile /> }]);
  return render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
};

/** A barra de salvar só existe com alteração pendente. */
const alterarDescricao = () =>
  fireEvent.change(screen.getByLabelText(/^Sobre o seu negócio/), {
    target: { value: "Hospedagem com área verde e piscina" },
  });
const salvar = () => fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));

/** Arquivo com o tamanho informado sem alocar o conteúdo. */
const arquivo = (nome: string, tipo: string, tamanho: number) => {
  const file = new File(["x"], nome, { type: tipo });
  Object.defineProperty(file, "size", { value: tamanho });
  return file;
};

beforeEach(() => {
  // O jsdom não tem ResizeObserver, usado pelas caixas de marcar dos horários.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
  vi.spyOn(providerService, "fetchMe").mockResolvedValue(perfilHotel);
  vi.spyOn(providerService, "updatePublicProfile").mockResolvedValue({});
  vi.spyOn(providerService, "updateMe").mockResolvedValue({});
  vi.spyOn(providerService, "fetchCompleteness").mockResolvedValue({
    isComplete: true,
    missingFields: [],
    recommendedFields: [],
  });
  vi.spyOn(serviceService, "list").mockResolvedValue([servico]);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

it("recusa foto de perfil acima de 2 MB e avisa, sem trocar a imagem", async () => {
  renderTela();
  const input = await screen.findByLabelText("Escolher foto de perfil");

  fireEvent.change(input, { target: { files: [arquivo("logo.png", "image/png", 2 * 1024 * 1024 + 1)] } });

  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith(expect.stringMatching(/mais de 2 MB/))
  );
  expect(screen.getByAltText("Foto de perfil").getAttribute("src")).toBe(perfilHotel.user.avatar_url);
});

it("recusa formato que a API não aceita (GIF)", async () => {
  renderTela();
  const input = await screen.findByLabelText("Escolher foto de perfil");

  fireEvent.change(input, { target: { files: [arquivo("logo.gif", "image/gif", 1000)] } });

  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith(expect.stringMatching(/JPEG, PNG ou WebP/))
  );
});

it("ao salvar sem trocar imagens, não reenvia avatar nem galeria", async () => {
  renderTela();
  await screen.findByLabelText("Escolher foto de perfil");

  alterarDescricao();
  salvar();

  await waitFor(() => expect(providerService.updatePublicProfile).toHaveBeenCalledTimes(1));
  const payload = vi.mocked(providerService.updatePublicProfile).mock.calls[0][0];
  expect(payload).not.toHaveProperty("avatar_url");
  expect(payload).not.toHaveProperty("gallery_images");
  expect(payload.city).toBe("São Paulo");
  expect(payload.description).toBe("Hospedagem com área verde e piscina");
  // Nome não mudou: a rota da conta não é chamada.
  expect(providerService.updateMe).not.toHaveBeenCalled();
});

it("mostra a mensagem da API quando o salvamento é recusado", async () => {
  vi.mocked(providerService.updatePublicProfile).mockRejectedValue(
    new Error("Envie no máximo 8 fotos na galeria.")
  );
  renderTela();
  await screen.findByLabelText("Escolher foto de perfil");

  alterarDescricao();
  salvar();

  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith("Envie no máximo 8 fotos na galeria.")
  );
});

it("perfil já publicado mostra recomendações como sugestão, sem alerta de bloqueio (G12)", async () => {
  vi.spyOn(providerService, "fetchCompleteness").mockResolvedValue({
    isComplete: true,
    missingFields: [],
    recommendedFields: ["operating_hours", "amenities"],
  });

  renderTela();

  expect(
    await screen.findByText(/adicione: Horário de funcionamento, Comodidades\./)
  ).toBeTruthy();
  expect(screen.getByText("Tudo pronto para a vitrine")).toBeTruthy();
  expect(screen.queryByText(/para aparecer na vitrine$/)).toBeNull();
});

it("sem recomendações pendentes, nenhuma sugestão aparece", async () => {
  renderTela();

  // O link público só aparece depois da resposta de completude.
  await screen.findByRole("link", { name: /Ver como o tutor vê/ });
  expect(screen.getByText("Tudo pronto para a vitrine")).toBeTruthy();
  expect(screen.queryByText(/Para atrair mais tutores/)).toBeNull();
});

it("Descartar só aparece com alteração e volta ao último estado salvo, sem recarregar (E-23)", async () => {
  renderTela();
  const nome = (await screen.findByDisplayValue("Hotel Patinhas")) as HTMLInputElement;
  const descartar = () => screen.queryByRole("button", { name: "Descartar" });
  expect(descartar()).toBeNull();

  fireEvent.change(nome, { target: { name: "business_name", value: "Hotel Salvo" } });
  expect(descartar()).toBeTruthy();
  salvar();
  await waitFor(() => expect(providerService.updatePublicProfile).toHaveBeenCalledTimes(1));
  // O nome é dado da conta e vai por outra rota.
  expect(providerService.updateMe).toHaveBeenCalledWith({ business_name: "Hotel Salvo" });
  await waitFor(() => expect(descartar()).toBeNull());

  fireEvent.change(nome, { target: { name: "business_name", value: "Rascunho" } });
  fireEvent.click(descartar()!);
  // Volta ao valor salvo, não ao carregado inicialmente.
  expect(nome.value).toBe("Hotel Salvo");
  expect(descartar()).toBeNull();
});
