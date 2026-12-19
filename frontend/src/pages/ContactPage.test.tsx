import { expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { ContactPage } from "./ContactPage";

// jsdom não tem IntersectionObserver (animações whileInView).
class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
vi.stubGlobal("IntersectionObserver", NoopObserver);

it("o Instagram é o único contato exibido", () => {
  const { container } = render(
    <MemoryRouter>
      <ContactPage />
    </MemoryRouter>
  );

  expect(screen.getByRole("link", { name: "Abrir @pet_plusbr" }).getAttribute("href")).toBe(
    "https://www.instagram.com/pet_plusbr/"
  );
  expect(container.querySelector("form")).toBeNull();
  expect(container.querySelector('a[href^="mailto:"], a[href^="tel:"], a[href*="github"]')).toBeNull();
});
