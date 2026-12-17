import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Services } from "./Services";
import { serviceService, type Service } from "../../lib/services/serviceService";
import { providerService } from "../../lib/services/providerService";
import { ApiError } from "../../lib/httpClient";

vi.mock("../../contexts/AuthContext", () => ({
  useAuth: () => ({ token: "fake-token" }),
}));

const servicoHotel: Service = {
  id: "s1",
  provider_id: "p1",
  name: "Hospedagem completa",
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
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <Services />
      </MemoryRouter>
    </QueryClientProvider>
  );
};

beforeEach(() => {
  vi.spyOn(providerService, "fetchMe").mockResolvedValue({ payment_policy: "PRESENCIAL" });
  vi.spyOn(providerService, "updateMe").mockResolvedValue({});
});

afterEach(() => vi.restoreAllMocks());

it("lista os serviços com a unidade de cobrança que o backend derivou", async () => {
  vi.spyOn(serviceService, "list").mockResolvedValue([servicoHotel]);

  renderTela();

  expect(await screen.findByText("Hospedagem completa")).toBeTruthy();
  // DIARIA veio do backend; o front não decide isso
  expect(screen.getByText("por diária")).toBeTruthy();
  expect(screen.getByText("R$ 120,00")).toBeTruthy();
});

it("mostra estado vazio quando não há serviços", async () => {
  vi.spyOn(serviceService, "list").mockResolvedValue([]);

  renderTela();

  expect(await screen.findByText("Nenhum serviço cadastrado ainda")).toBeTruthy();
});

it("mostra erro com retry quando a listagem falha", async () => {
  vi.spyOn(serviceService, "list").mockRejectedValue(
    new ApiError(403, "FORBIDDEN", "Apenas parceiros aprovados podem gerenciar serviços.")
  );

  renderTela();

  expect(
    await screen.findByText("Apenas parceiros aprovados podem gerenciar serviços.")
  ).toBeTruthy();
  expect(screen.getByRole("button", { name: /tentar novamente/i })).toBeTruthy();
});

it("bloqueia criação com nome vazio e preço zerado", async () => {
  vi.spyOn(serviceService, "list").mockResolvedValue([]);
  const create = vi.spyOn(serviceService, "create").mockResolvedValue(servicoHotel);

  renderTela();
  await screen.findByText("Nenhum serviço cadastrado ainda");

  fireEvent.click(screen.getByRole("button", { name: "Novo serviço" }));
  fireEvent.change(await screen.findByLabelText(/^Preço/), { target: { value: "0" } });
  fireEvent.click(screen.getByRole("button", { name: /criar serviço/i }));

  await waitFor(() => expect(screen.getByText("Informe o nome do serviço")).toBeTruthy());
  // A máscara não guarda valor zerado: o campo volta a ficar vazio.
  expect(screen.getByText("Informe o preço")).toBeTruthy();
  expect(create).not.toHaveBeenCalled();
});

/** Abre o modal de cobrança, que só libera depois de carregar a política. */
const abrirCobranca = async () => {
  const botao = screen.getByRole("button", {
    name: "Configuração de cobrança",
  }) as HTMLButtonElement;
  await waitFor(() => expect(botao.disabled).toBe(false));
  fireEvent.click(botao);
  await screen.findByRole("heading", { name: "Configuração de cobrança" });
};
const opcao = (nome: RegExp) => screen.getByRole("radio", { name: nome }) as HTMLInputElement;

it("salva a política de cobrança escolhida no modal", async () => {
  vi.spyOn(serviceService, "list").mockResolvedValue([]);

  renderTela();
  await screen.findByText("Nenhum serviço cadastrado ainda");

  await abrirCobranca();
  // Texto da DEC-A: o parceiro decide cada solicitação, inclusive no presencial.
  expect(screen.getByText("Você confirma ou recusa cada solicitação; o tutor paga no local.")).toBeTruthy();
  expect(opcao(/Pagamento presencial/).checked).toBe(true);

  fireEvent.click(opcao(/Pagamento antecipado/));
  expect(providerService.updateMe).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

  await waitFor(() =>
    expect(providerService.updateMe).toHaveBeenCalledWith({ payment_policy: "PRE_PAGO" })
  );
  await waitFor(() =>
    expect(screen.queryByRole("heading", { name: "Configuração de cobrança" })).toBeNull()
  );
});

it("mantém a política anterior quando o backend recusa a troca", async () => {
  vi.spyOn(serviceService, "list").mockResolvedValue([]);
  vi.mocked(providerService.updateMe).mockRejectedValue(
    new ApiError(422, "VALIDATION_ERROR", "Política de cobrança inválida.")
  );

  renderTela();
  await screen.findByText("Nenhum serviço cadastrado ainda");

  await abrirCobranca();
  fireEvent.click(opcao(/Pagamento antecipado/));
  fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
  await waitFor(() => expect(providerService.updateMe).toHaveBeenCalledTimes(1));

  // O modal continua aberto; ao reabrir, vale a política que está no backend.
  const cancelar = screen.getByRole("button", { name: "Cancelar" }) as HTMLButtonElement;
  await waitFor(() => expect(cancelar.disabled).toBe(false));
  fireEvent.click(cancelar);
  await waitFor(() =>
    expect(screen.queryByRole("heading", { name: "Configuração de cobrança" })).toBeNull()
  );
  await abrirCobranca();
  expect(opcao(/Pagamento presencial/).checked).toBe(true);
});

// --- SRV-F2: editar e excluir ---

it("entra em modo edição com os campos preenchidos e salva via PUT", async () => {
  vi.spyOn(serviceService, "list").mockResolvedValue([servicoHotel]);
  const update = vi.spyOn(serviceService, "update").mockResolvedValue(servicoHotel);

  renderTela();
  await screen.findByText("Hospedagem completa");

  fireEvent.click(screen.getByLabelText("Editar Hospedagem completa"));

  // O mesmo modal serve para editar, já preenchido.
  expect(await screen.findByText("Editar serviço")).toBeTruthy();
  expect((screen.getByLabelText(/^Nome do serviço/) as HTMLInputElement).value).toBe(
    "Hospedagem completa"
  );

  fireEvent.change(screen.getByLabelText(/^Nome do serviço/), {
    target: { value: "Hospedagem premium" },
  });
  fireEvent.click(screen.getByRole("button", { name: /salvar alterações/i }));

  await waitFor(() => expect(update).toHaveBeenCalledTimes(1));
  expect(update.mock.calls[0][0]).toBe("s1");
  expect(update.mock.calls[0][1]).toMatchObject({
    name: "Hospedagem premium",
    category: "BOARDING",
    price: 120,
  });
});

it("cancelar a edição não deixa dados no cadastro seguinte", async () => {
  vi.spyOn(serviceService, "list").mockResolvedValue([servicoHotel]);

  renderTela();
  await screen.findByText("Hospedagem completa");

  fireEvent.click(screen.getByLabelText("Editar Hospedagem completa"));
  await screen.findByText("Editar serviço");

  fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
  await waitFor(() => expect(screen.queryByText("Editar serviço")).toBeNull());

  fireEvent.click(screen.getByRole("button", { name: "Novo serviço" }));
  await screen.findByRole("heading", { name: "Novo serviço" });
  expect((screen.getByLabelText(/^Nome do serviço/) as HTMLInputElement).value).toBe("");
});

it("exclui só após confirmação no diálogo", async () => {
  vi.spyOn(serviceService, "list").mockResolvedValue([servicoHotel]);
  const remove = vi.spyOn(serviceService, "remove").mockResolvedValue(undefined);

  renderTela();
  await screen.findByText("Hospedagem completa");

  fireEvent.click(screen.getByLabelText("Excluir Hospedagem completa"));
  await screen.findByRole("heading", { name: "Excluir serviço" });

  // Cancelar não exclui nada.
  fireEvent.click(screen.getByRole("button", { name: /^cancelar$/i }));
  await waitFor(() =>
    expect(screen.queryByRole("heading", { name: "Excluir serviço" })).toBeNull()
  );
  expect(remove).not.toHaveBeenCalled();

  fireEvent.click(screen.getByLabelText("Excluir Hospedagem completa"));
  await screen.findByRole("heading", { name: "Excluir serviço" });
  fireEvent.click(screen.getByRole("button", { name: /excluir serviço/i }));

  await waitFor(() => expect(remove).toHaveBeenCalledWith("s1"));
});

it("avisa quando o backend recusa a exclusão", async () => {
  vi.spyOn(serviceService, "list").mockResolvedValue([servicoHotel]);
  vi.spyOn(serviceService, "remove").mockRejectedValue(
    new ApiError(403, "FORBIDDEN", "Apenas parceiros aprovados podem gerenciar serviços.")
  );

  renderTela();
  await screen.findByText("Hospedagem completa");

  fireEvent.click(screen.getByLabelText("Excluir Hospedagem completa"));
  await screen.findByRole("heading", { name: "Excluir serviço" });
  fireEvent.click(screen.getByRole("button", { name: /excluir serviço/i }));

  // Num erro o diálogo NÃO fecha — fechar sugeriria que a exclusão aconteceu.
  await waitFor(() =>
    expect(screen.getByRole("heading", { name: "Excluir serviço" })).toBeTruthy()
  );
});
