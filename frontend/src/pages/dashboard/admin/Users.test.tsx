import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Users } from "./Users";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));
vi.mock("../../../contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "admin", role_id: 1 }, isLoading: false }),
}));

const fetchMock = vi.fn();
beforeEach(() => {
  fetchMock.mockImplementation(async (url: string) => {
    const page = new URL(url).searchParams.get("page");
    const body = [
      { id: `u${page}`, full_name: `Pessoa ${page}`, email: "p@petplus.test", role_id: 5, created_at: "2026-11-20T10:00:00Z" },
    ];
    return new Response(JSON.stringify(body), { status: 200, headers: { "X-Total-Count": "23" } });
  });
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

it("pagina os usuários pela API e volta à primeira página ao buscar", async () => {
  render(<Users />);
  await screen.findByText("Pessoa 1");
  expect(screen.getByText("1–10 de 23 usuários")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
  await screen.findByText("Pessoa 2");
  expect(screen.getByText("11–20 de 23 usuários")).toBeTruthy();

  fireEvent.change(screen.getByPlaceholderText("Buscar por nome ou e-mail..."), {
    target: { value: "ana" },
  });
  await waitFor(() => {
    const params = new URL(fetchMock.mock.lastCall![0]).searchParams;
    expect([params.get("q"), params.get("page"), params.get("limit")]).toEqual(["ana", "1", "10"]);
  });
});
