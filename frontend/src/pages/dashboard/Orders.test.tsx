import { it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";
import { OrderDetails } from "./OrderDetails";
import { Orders } from "./Orders";
import { orderService, type Order } from "../../lib/services/orderService";
vi.mock('../../contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'store-qa', role_id: 2 } }) }));
const pageOf = (orders: Order[]) => ({ orders, page: 1, limit: 20, total: orders.length, totalPages: 1,
  summary: { totalOrders: orders.length, pendingOrders: orders.length, monthlyRevenue: 0 } });

const pedido = (overrides: Partial<Order> = {}): Order => ({
  id: "abcdef12-0000-4000-8000-000000000001",
  provider_id: "p1",
  customer_id: "c1",
  total_price: 89.9,
  status: "PAGO",
  created_at: "2026-10-20T14:00:00Z",
  updated_at: "2026-10-20T14:00:00Z",
  customer: { id: "c1", full_name: "Maria Tutora", email: "maria@petplus.test", phone: null },
  items: [],
  ...overrides,
});

const renderTela = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={["/dashboard/orders"]}>
        <Routes>
          <Route path="/dashboard/orders" element={<Orders />} />
          <Route path="/dashboard/orders/:orderId" element={<OrderDetails />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
};

const abrirDetalhe = async () => {
  fireEvent.click(await screen.findByRole("link", { name: /^Ver detalhes do pedido #/ }));
  await screen.findByRole("heading", { name: "Pedido #ABCDEF12" });
};

afterEach(() => vi.restoreAllMocks());

it("mostra ao lojista o endereço de entrega gravado no pedido (E-05)", async () => {
  vi.spyOn(orderService, "listProviderOrdersPage").mockResolvedValue(pageOf([
    pedido({
      shipping_address: {
        cep: "01001-000",
        rua: "Praça da Sé",
        numero: "100",
        complemento: "Apto 12",
        bairro: "Sé",
        cidade: "São Paulo",
        estado: "SP",
      },
    }),
  ]));

  renderTela();
  await abrirDetalhe();

  expect(screen.getByText("Endereço de entrega")).toBeTruthy();
  expect(screen.getByText("Praça da Sé, 100 — Apto 12")).toBeTruthy();
  expect(screen.getByText("Sé, São Paulo/SP")).toBeTruthy();
  expect(screen.getByText("CEP 01001-000")).toBeTruthy();
});

it("pedido antigo, sem endereço gravado, avisa em vez de quebrar", async () => {
  vi.spyOn(orderService, "listProviderOrdersPage").mockResolvedValue(pageOf([pedido({ shipping_address: null })]));

  renderTela();
  await abrirDetalhe();

  expect(screen.getByText("Endereço não registrado neste pedido.")).toBeTruthy();
});

it("usa componentes do design system: indicadores, sem cor crua inline e ação com nome acessível (E-23)", async () => {
  vi.spyOn(orderService, "listProviderOrdersPage").mockResolvedValue(pageOf([pedido()]));
  const { container } = renderTela();
  expect(await screen.findByText("Vendas reconhecidas no mês")).toBeTruthy();
  expect(screen.queryByText("Receita do Mês")).toBeNull();
  expect(container.querySelector('[style*="#3b82f6"], [style*="#eff6ff"]')).toBeNull();
  expect(await screen.findByRole("link", { name: "Ver detalhes do pedido #ABCDEF12" })).toBeTruthy();
});

it("mensagem de busca vazia mostra o termo aplicado, não o que ainda está sendo digitado (E-23)", async () => {
  const list = vi.spyOn(orderService, "listProviderOrdersPage").mockResolvedValue(pageOf([]));
  renderTela();
  const campo = await screen.findByRole("searchbox", { name: "Buscar pedidos por ID ou cliente" });
  fireEvent.change(campo, { target: { value: "maria" } });
  expect(await screen.findByText('Nenhum pedido encontrado para "maria".')).toBeTruthy();
  expect(list).toHaveBeenLastCalledWith(1, "maria", expect.anything(), {
    limit: 10,
    status: undefined,
  });
  fireEvent.change(campo, { target: { value: "joão" } });
  expect(screen.getByText('Nenhum pedido encontrado para "maria".')).toBeTruthy();
});

it("lojista avança o pedido uma etapa por vez, com confirmação", async () => {
  let atual = pedido();
  vi.spyOn(orderService, "listProviderOrdersPage").mockImplementation(async () => pageOf([atual]));
  const updateStatus = vi
    .spyOn(orderService, "updateStatus")
    .mockImplementation(async (_id, status) => (atual = { ...atual, status }));
  renderTela();
  await abrirDetalhe();

  fireEvent.click(await screen.findByRole("button", { name: "Começar preparação" }));
  expect(updateStatus).not.toHaveBeenCalled();
  fireEvent.click(
    within(screen.getByRole("dialog")).getByRole("button", { name: "Começar preparação" })
  );

  expect(await screen.findByRole("button", { name: "Marcar como enviado" })).toBeTruthy();
  expect(updateStatus).toHaveBeenCalledExactlyOnceWith(atual.id, "PREPARANDO");
});

it.each(["AGUARDANDO_PAGAMENTO", "CONCLUIDO", "CANCELADO"])(
  "pedido %s não oferece próxima etapa ao lojista",
  async (status) => {
    vi.spyOn(orderService, "listProviderOrdersPage").mockResolvedValue(pageOf([pedido({ status })]));
    renderTela();
    await abrirDetalhe();
    expect(
      screen.queryByRole("button", { name: /Começar preparação|Marcar como enviado|Concluir pedido/ })
    ).toBeNull();
  }
);
