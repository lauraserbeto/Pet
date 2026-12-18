import { expect, it } from "vitest";
import { nextOpenDay, operatingHoursError } from "./operatingHours";

// 21/12/2026 é segunda; terça está fechada.
const hours = {
  mon: { open: true, start: "08:00", end: "18:00" },
  tue: { open: false, start: "08:00", end: "18:00" },
  quarta: { open: true, start: "09:30", end: "12:00" },
};

it("aceita o período dentro do horário, inclusive nos limites", () => {
  expect(operatingHoursError(hours, "2026-12-21T08:00", "2026-12-21T18:00")).toBe("");
  expect(operatingHoursError(hours, "2026-12-23T09:30", "2026-12-23T10:30")).toBe("");
});

it("explica dia fechado, horário fora e virada do dia", () => {
  expect(operatingHoursError(hours, "2026-12-22T10:00", "2026-12-22T11:00")).toMatch(/não atende/);
  expect(operatingHoursError(hours, "2026-12-21T07:00", "2026-12-21T09:00")).toBe(
    "Nesse dia, o pet sitter atende das 8h às 18h."
  );
  expect(operatingHoursError(hours, "2026-12-21T17:30", "2026-12-21T18:30")).not.toBe("");
  expect(operatingHoursError(hours, "2026-12-21T17:00", "2026-12-22T09:00")).not.toBe("");
});

it("sem horário informado não restringe", () => {
  for (const value of [null, {}, { mon: { open: false } }])
    expect(operatingHoursError(value, "2026-12-22T03:00", "2026-12-22T04:00")).toBe("");
});

it("sugere o próximo dia aberto", () => {
  const tuesday = new Date("2026-12-22T12:00");
  expect(nextOpenDay(hours, tuesday).getDate()).toBe(23);
  expect(nextOpenDay(null, tuesday)).toBe(tuesday);
});
