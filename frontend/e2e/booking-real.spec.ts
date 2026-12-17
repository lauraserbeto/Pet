import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";

// Leituras ainda em andamento quando o teste acaba não são falha dele.
test.afterEach(async ({ page }) => {
  await page.unrouteAll({ behavior: "ignoreErrors" });
});

const path = process.env.BKG_E2E_FIXTURE;
const base = process.env.BKG_E2E_API;
const fixture = path ? JSON.parse(readFileSync(path, "utf8")) : null;

for (const kind of ["hotel", "sitter"] as const) {
  test(`BKG integrado com API e Postgres: ${kind}`, async ({ page }, testInfo) => {
    test.skip(!fixture || !base, "Exige fixture descartável e backend local de teste.");
    if (!base || !/^http:\/\/(127\.0\.0\.1|localhost):\d+\/api\/v1$/.test(base))
      throw Error("API deve ser local de teste.");
    const selected = fixture[kind];
    await page.setViewportSize({ width: kind === "hotel" ? 1280 : 390, height: 900 });
    await page.addInitScript(
      ({ user, token }) => {
        localStorage.setItem("petplus_user", JSON.stringify(user));
        localStorage.setItem("petplus_token", token);
      },
      { user: fixture.user, token: fixture.token }
    );
    // Proxy de transporte para a API isolada; nenhuma resposta de negócio é simulada.
    await page.route("**/api/v1/**", async (route) => {
      const url = new URL(route.request().url());
      const response = await route.fetch({
        url: base + url.pathname.replace(/^\/api\/v1/, "") + url.search,
      });
      await route.fulfill({ response });
    });
    await page.goto(`/tutor/agendar/${selected.providerId}`);
    await page.getByRole("combobox", { name: /^Serviço/ }).click();
    await page
      .getByRole("option", { name: kind === "hotel" ? /Hospedagem E2E/ : /Passeio E2E/ })
      .click();
    await page.getByRole("combobox", { name: /^Pet/ }).click();
    await page.getByRole("option").first().click();
    if (kind === "hotel") {
      await page.locator("#booking-start").fill("2099-01-10");
      await page.locator("#booking-end").fill("2099-01-11");
    } else {
      await page.locator("#booking-day").fill("2099-01-15");
      await page.getByRole("combobox", { name: /^Duração/ }).click();
      await page.getByRole("option", { name: "2 horas", exact: true }).click();
    }
    await page.locator("#booking-time").fill("10:00");
    await page.screenshot({ path: testInfo.outputPath("reserva-formulario-integrado.png"), fullPage: true });
    await page.getByRole("button", { name: "Enviar solicitação" }).click();
    await expect(page.getByRole("heading", { name: "Sua solicitação" })).toBeVisible();
    if (kind === "hotel") {
      await page.getByRole("button", { name: "Pagar agendamento" }).click();
      await expect(page.getByRole("dialog")).toHaveCSS("opacity", "1");
      await page.screenshot({ path: testInfo.outputPath("reserva-pagamento-integrado.png"), fullPage: true, animations: "disabled" });
      await page.getByRole("button", { name: "Confirmar pagamento simulado" }).click();
      await expect(page.getByText("Pago (simulado)", { exact: true })).toBeVisible();
    } else await expect(page.getByText(/Solicitação enviada. Aguarde/)).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: "Sua solicitação" })).toBeVisible();
    await page.getByRole("link", { name: "Meus Agendamentos", exact: true }).last().click();
    const card = page.getByRole("article", {
      name: kind === "hotel" ? "Hospedagem E2E" : "Passeio E2E",
    });
    const mine = await page.request.get(base + "/appointments/my", { headers: { Authorization: `Bearer ${fixture.token}` } });
    const reservation = (await mine.json()).find((item: { service_id: string }) => item.service_id === selected.serviceId);
    expect(reservation).toBeTruthy();
    const confirmed = await page.request.patch(base + `/appointments/${reservation.id}/status`, {
      headers: { Authorization: `Bearer ${selected.partnerToken}` }, data: { status: "CONFIRMADO" },
    });
    expect(confirmed.status()).toBe(200);
    await page.getByRole("button", { name: "Atualizar", exact: true }).click();
    await expect(card.getByText("Tudo certo com o seu agendamento", { exact: true })).toBeVisible();
    await card.getByRole("link", { name: /^Ver detalhes de/ }).click();
    await page.getByRole("button", { name: "Cancelar agendamento" }).click();
    await page.getByRole("button", { name: "Confirmar cancelamento" }).click();
    await expect(page.getByText("Este agendamento foi cancelado", { exact: true })).toBeVisible();
    if (kind === "hotel") await expect(page.getByText(/Estornado \(simulado\)/)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true
    );
    await page.screenshot({ path: testInfo.outputPath("reserva-integrada.png"), fullPage: true });
  });
}
