process.env.JWT_SECRET ||= "test-secret-com-mais-de-32-caracteres-0000";
process.env.DATABASE_URL ||= "postgresql://user:pass@localhost:5432/petplus_test";
process.env.FRONTEND_URL ||= "http://localhost:5173";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { assertWithinOperatingHours } = require("../../src/utils/operatingHours");

// 21/12/2026 é segunda; terça está fechada; quarta usa a chave antiga.
const hours = {
  mon: { open: true, start: "08:00", end: "18:00" },
  tue: { open: false, start: "08:00", end: "18:00" },
  quarta: { open: true, start: "09:30", end: "12:00" },
};
const at = (value) => new Date(`${value}:00-03:00`);
const check = (start, end, value = hours) => () =>
  assertWithinOperatingHours(value, at(start), at(end));
const refused = { statusCode: 422, code: "OUTSIDE_OPERATING_HOURS" };

test("aceita dentro do horário, inclusive nos limites e com chave antiga", () => {
  assert.doesNotThrow(check("2026-12-21T08:00", "2026-12-21T18:00"));
  assert.doesNotThrow(check("2026-12-23T09:30", "2026-12-23T12:00"));
});

test("recusa dia fechado, dia não informado, fora da faixa e virada do dia", () => {
  for (const [start, end] of [
    ["2026-12-22T10:00", "2026-12-22T11:00"],
    ["2026-12-24T10:00", "2026-12-24T11:00"],
    ["2026-12-21T07:59", "2026-12-21T09:00"],
    ["2026-12-21T17:00", "2026-12-21T18:01"],
    ["2026-12-21T17:00", "2026-12-22T09:00"],
  ])
    assert.throws(check(start, end), refused, start);
});

test("usa o fuso do negócio: 23h de segunda não vira terça", () => {
  const late = { mon: { open: true, start: "20:00", end: "23:30" } };
  assert.doesNotThrow(check("2026-12-21T22:00", "2026-12-21T23:30", late));
});

test("sem horário utilizável não restringe", () => {
  for (const value of [null, {}, "x", { mon: { open: false } }, { mon: { open: true } }])
    assert.doesNotThrow(check("2026-12-22T03:00", "2026-12-22T04:00", value));
});
