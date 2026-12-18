import { beforeEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { PetSitterOnboarding } from "./PetSitterOnboarding";
import { userService } from "../../lib/services/userService";

const auth = vi.hoisted(() => ({ setUser: vi.fn() }));
vi.mock("../../contexts/AuthContext", () => ({ useAuth: () => auth }));
vi.mock("../../lib/services/userService", () => ({ userService: { getMe: vi.fn(), getMyEvaluation: vi.fn(), submitSitterEvaluation: vi.fn() } }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
beforeEach(() => {
  vi.clearAllMocks();
  localStorage.setItem("petplus_user", "{}");
});

it("COMPLETED sem aprovação não entra em loop entre onboarding e painel", async () => {
  vi.mocked(userService.getMe).mockResolvedValue({
    id: "qa",
    full_name: "QA",
    email: "qa@petplus.test",
    role_id: 4,
    onboarding_step: "COMPLETED",
    provider_status: "PENDENTE",
  });
  render(
    <MemoryRouter>
      <PetSitterOnboarding />
    </MemoryRouter>
  );
  expect(await screen.findByText("Painel ainda indisponível")).toBeTruthy();
  expect(userService.getMe).toHaveBeenCalledTimes(1);
  expect(auth.setUser).toHaveBeenCalledTimes(1);
});

it("falha de leitura mantém uma opção de nova consulta sem encerrar a sessão", async () => {
  vi.mocked(userService.getMe)
    .mockRejectedValueOnce(Error("offline"))
    .mockResolvedValueOnce({
      id: "qa",
      full_name: "QA",
      email: "qa@petplus.test",
      role_id: 4,
      onboarding_step: "IN_REVIEW",
      provider_status: "EM_REVISAO",
    });
  render(
    <MemoryRouter>
      <PetSitterOnboarding />
    </MemoryRouter>
  );
  await screen.findByText("Não foi possível consultar seu cadastro");
  fireEvent.click(screen.getByRole("button", { name: "Consultar novamente" }));
  expect(await screen.findByText("Avaliação em Análise")).toBeTruthy();
  expect(localStorage.getItem("petplus_user")).not.toBeNull();
});

it("candidatura recusada mostra o motivo, mantém as respostas e permite reenviar", async () => {
  vi.mocked(userService.getMe).mockResolvedValue({
    id: "qa",
    full_name: "QA",
    email: "qa@petplus.test",
    role_id: 4,
    onboarding_step: "REJECTED",
    provider_status: "PENDENTE",
  });
  const answers = { experience: "Cuido de cães", medicines: "Via oral", elderly: "Sim" };
  const quiz = { q1: "B", q2: "C", q3: "B" };
  const photos = ["https://petplus.test/foto.jpg"];
  vi.mocked(userService.getMyEvaluation).mockResolvedValue({
    id: "e1",
    user_id: "qa",
    status: "REJECTED",
    feedback: "Envie fotos do portão.",
    experience_details: JSON.stringify(answers),
    quiz_answers: quiz,
    environment_photos: photos,
    created_at: "2026-12-18T10:00:00Z",
  });
  vi.mocked(userService.submitSitterEvaluation).mockResolvedValue(undefined);
  render(
    <MemoryRouter>
      <PetSitterOnboarding />
    </MemoryRouter>
  );
  expect((await screen.findByRole("status")).textContent).toContain("Envie fotos do portão.");
  expect(screen.getByDisplayValue("Cuido de cães")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Avançar" }));
  expect(screen.getByAltText("Foto 1 do ambiente")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Avançar" }));
  fireEvent.click(screen.getByRole("button", { name: "Enviar para Análise" }));
  expect(await screen.findByText("Avaliação em Análise")).toBeTruthy();
  expect(userService.submitSitterEvaluation).toHaveBeenCalledWith({
    experience_details: answers,
    environment_photos: photos,
    quiz_answers: quiz,
  });
});
