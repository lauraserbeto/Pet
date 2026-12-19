import { expect, it } from "vitest";
import { tutorActions } from "./appointmentProgress";

const start = new Date("2026-12-20T14:00:00-03:00");
const item = (payment_policy: "PRE_PAGO" | "PRESENCIAL") =>
  ({ status: "PENDENTE", payment_policy, payment: null, start_time: start.toISOString() }) as Parameters<
    typeof tutorActions
  >[0];

it("antes do início, o tutor paga ou cancela o pré-pago", () => {
  expect(tutorActions(item("PRE_PAGO"), start.getTime() - 1)).toEqual({
    canPay: true,
    canCancel: true,
  });
});

it("depois do início, o pré-pago sem pagamento só pode ser encerrado", () => {
  expect(tutorActions(item("PRE_PAGO"), start.getTime())).toEqual({
    canPay: false,
    canCancel: true,
  });
});

it("depois do início, o presencial sem resposta continua com o parceiro", () => {
  expect(tutorActions(item("PRESENCIAL"), start.getTime()).canCancel).toBe(false);
});
