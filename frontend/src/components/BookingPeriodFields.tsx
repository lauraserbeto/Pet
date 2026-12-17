import { FormField } from "./ui/form-field";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { addHours, MAX_HOURS, hoursBetween, splitLocal, toLocal } from "../lib/bookingPeriod";
import type { BillingUnit } from "../lib/services/serviceService";

/** Hotel escolhe entrada e saída; serviço por hora escolhe data, início e duração. */
export function BookingPeriodFields({
  unit,
  start,
  end,
  onChange,
}: {
  unit: BillingUnit;
  start: string;
  end: string;
  onChange: (start: string, end: string) => void;
}) {
  const from = splitLocal(start);
  const to = splitLocal(end);
  const today = toLocal(new Date()).slice(0, 10);

  if (unit === "DIARIA") {
    // Entrada e saída usam o mesmo horário; a diária conta os dias.
    const update = (startDate: string, endDate: string, time: string) =>
      onChange(`${startDate}T${time}`, `${endDate}T${time}`);
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField id="booking-start" label="Entrada" required>
          <Input
            id="booking-start"
            type="date"
            required
            min={today}
            value={from.date}
            onChange={(event) => {
              const date = event.target.value;
              // Saída antes da entrada: empurra para o dia seguinte.
              const next =
                date && to.date <= date ? splitLocal(addHours(`${date}T12:00`, 24)).date : to.date;
              update(date, next, from.time);
            }}
          />
        </FormField>
        <FormField id="booking-end" label="Saída" required>
          <Input
            id="booking-end"
            type="date"
            required
            min={from.date || today}
            value={to.date}
            onChange={(event) => update(from.date, event.target.value, from.time)}
          />
        </FormField>
        <FormField id="booking-time" label="Horário" required>
          <Input
            id="booking-time"
            type="time"
            required
            value={from.time}
            onChange={(event) => update(from.date, to.date, event.target.value)}
          />
        </FormField>
      </div>
    );
  }

  const hours = Math.min(MAX_HOURS, Math.max(1, hoursBetween(start, end) || 1));
  const move = (date: string, time: string) => {
    const next = `${date}T${time}`;
    onChange(next, addHours(next, hours));
  };
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <FormField id="booking-day" label="Data" required>
        <Input
          id="booking-day"
          type="date"
          required
          min={today}
          value={from.date}
          onChange={(event) => move(event.target.value, from.time)}
        />
      </FormField>
      <FormField id="booking-time" label="Início" required>
        <Input
          id="booking-time"
          type="time"
          required
          value={from.time}
          onChange={(event) => move(from.date, event.target.value)}
        />
      </FormField>
      <FormField id="booking-hours" label="Duração" required>
        <Select
          value={String(hours)}
          onValueChange={(value) => value && onChange(start, addHours(start, Number(value)))}
        >
          <SelectTrigger id="booking-hours">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Array.from({ length: MAX_HOURS }, (_, index) => (
              <SelectItem key={index + 1} value={String(index + 1)}>
                {index === 0 ? "1 hora" : `${index + 1} horas`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
    </div>
  );
}
