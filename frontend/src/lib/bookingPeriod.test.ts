import { expect, it } from "vitest";
import { bookingPreview } from "./appointmentBooking";
import { defaultEnd, fitEnd, moveEnd, moveStart, sameDayEnd } from "./bookingPeriod";

it("creche começa e termina no mesmo dia e custa uma diária", () => {
  const start = "2099-01-10T08:00";
  const end = defaultEnd("DIARIA", start, "DAYCARE");
  expect(end).toBe("2099-01-10T16:00");
  expect(bookingPreview(25, "DIARIA", start, end, 0)).toMatchObject({ quantity: 1, total: 25 });
});

it("hospedagem continua saindo no dia seguinte", () => {
  expect(defaultEnd("DIARIA", "2099-01-10T08:00", "BOARDING")).toBe("2099-01-11T08:00");
});

it("trocar de serviço mantém período válido e ajusta o que não serve", () => {
  expect(fitEnd("DIARIA", "2099-01-10T09:00", "2099-01-10T10:00", "DAYCARE")).toBe(
    "2099-01-10T17:00"
  );
  expect(fitEnd("DIARIA", "2099-01-10T09:00", "2099-01-12T09:00", "DAYCARE")).toBe(
    "2099-01-12T09:00"
  );
  expect(fitEnd("HORA", "2099-01-10T09:00", "2099-01-12T09:00")).toBe("2099-01-10T10:00");
});

it("saída na mesma data da entrada ganha um horário depois dela", () => {
  expect(moveEnd("2099-01-10T08:00", "2099-01-11T08:00", "2099-01-10")).toBe("2099-01-10T16:00");
  expect(moveEnd("2099-01-10T08:00", "2099-01-11T12:00", "2099-01-10")).toBe("2099-01-10T12:00");
  expect(sameDayEnd("2099-01-10T20:00")).toBe("2099-01-10T23:59");
});

it("mudar a entrada leva a saída junto quando preciso", () => {
  expect(moveStart("2099-01-10T08:00", "2099-01-10T16:00", "2099-01-15T08:00")).toBe(
    "2099-01-15T16:00"
  );
  expect(moveStart("2099-01-10T08:00", "2099-01-11T08:00", "2099-01-15T08:00")).toBe(
    "2099-01-16T08:00"
  );
  expect(moveStart("2099-01-10T08:00", "2099-01-11T08:00", "2099-01-10T10:00")).toBe(
    "2099-01-11T10:00"
  );
});
