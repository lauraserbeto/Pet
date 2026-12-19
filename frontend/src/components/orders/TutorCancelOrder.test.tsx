import { beforeEach, expect, test, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { toast } from "sonner";
import { TutorCancelOrder } from "./TutorCancelOrder";
import { orderService, type Order } from "../../lib/services/orderService";

vi.mock("../../contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "qa", role_id: 5 }, token: "qa" }),
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const order = (status: string) => ({ id: "pedido-1", status, items: [] }) as unknown as Order;
function show(status: string) {
  const client = new QueryClient();
  render(
    <QueryClientProvider client={client}>
      <TutorCancelOrder order={order(status)} />
    </QueryClientProvider>
  );
  return client;
}
const open = () => fireEvent.click(screen.getByRole("button", { name: "Cancelar pedido" }));
const confirm = () =>
  fireEvent.click(screen.getAllByRole("button", { name: "Cancelar pedido" }).at(-1)!);

beforeEach(() => vi.clearAllMocks());

test("só aparece enquanto o pedido não foi pago", () => {
  for (const status of ["PAGO", "PREPARANDO", "ENVIADO", "CONCLUIDO", "CANCELADO"]) show(status);
  expect(screen.queryByRole("button")).toBeNull();
});

test("pede confirmação e guarda o pedido cancelado", async () => {
  const cancel = vi.spyOn(orderService, "cancelOrder").mockResolvedValue(order("CANCELADO"));
  const client = show("AGUARDANDO_PAGAMENTO");
  open();
  expect(cancel).not.toHaveBeenCalled();
  expect(screen.getByRole("dialog", { name: "Cancelar este pedido?" })).toBeTruthy();
  confirm();
  await waitFor(() => expect(toast.success).toHaveBeenCalledWith("Pedido cancelado."));
  expect(cancel).toHaveBeenCalledExactlyOnceWith("pedido-1");
  expect(
    client.getQueryData<Order>(["tutor-orders", "qa", "detail", "pedido-1"])?.status
  ).toBe("CANCELADO");
});

test("recusa da API aparece para o tutor", async () => {
  vi.spyOn(orderService, "cancelOrder").mockRejectedValue(new Error("Encontramos um pagamento."));
  show("AGUARDANDO_PAGAMENTO");
  open();
  confirm();
  await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Encontramos um pagamento."));
});
