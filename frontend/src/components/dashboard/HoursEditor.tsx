import { useState } from "react";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import { DAYS, WEEKDAYS, type OperatingHour, type OperatingHours } from "../../lib/validation/publicProfile";

const same = (a: OperatingHour, b: OperatingHour) =>
  a.open === b.open && a.start === b.start && a.end === b.end;

/** Horários por dia. Segunda a sexta ficam em uma linha enquanto forem iguais. */
export function HoursEditor({
  value,
  onChange,
}: {
  value: OperatingHours;
  onChange: (hours: OperatingHours) => void;
}) {
  const weekIsEqual = WEEKDAYS.every((day) => same(value[day], value.mon));
  const [split, setSplit] = useState(false);
  const grouped = weekIsEqual && !split;

  const update = (ids: string[], change: Partial<OperatingHour>) => {
    const next = { ...value };
    for (const id of ids) next[id] = { ...next[id], ...change };
    onChange(next);
  };

  const rows = grouped
    ? [
        { id: "week", label: "Segunda a sexta", ids: WEEKDAYS },
        ...DAYS.slice(5).map((day) => ({ ...day, ids: [day.id as string] })),
      ]
    : DAYS.map((day) => ({ ...day, ids: [day.id as string] }));

  return (
    <div>
      <ul className="divide-y divide-slate-200 border-y border-slate-200">
        {rows.map((row) => {
          const hour = value[row.ids[0]];
          return (
            <li
              key={row.id}
              className="flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2.5"
            >
              <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold text-slate-800">
                <Checkbox
                  checked={hour.open}
                  onCheckedChange={(checked) => update(row.ids, { open: checked === true })}
                  className="h-5 w-5"
                />
                {row.label}
              </label>
              {hour.open ? (
                <div className="flex items-center gap-2 text-slate-600">
                  <div className="w-28">
                    <Input
                      type="time"
                      aria-label={`${row.label}: abre às`}
                      value={hour.start}
                      onChange={(event) => update(row.ids, { start: event.target.value })}
                    />
                  </div>
                  às
                  <div className="w-28">
                    <Input
                      type="time"
                      aria-label={`${row.label}: fecha às`}
                      value={hour.end}
                      onChange={(event) => update(row.ids, { end: event.target.value })}
                    />
                  </div>
                </div>
              ) : (
                <span className="text-slate-600">Fechado</span>
              )}
            </li>
          );
        })}
      </ul>
      {weekIsEqual && (
        <button
          type="button"
          onClick={() => setSplit(!split)}
          className="mt-2 min-h-11 rounded-md text-sm font-bold text-[var(--color-secondary-700)] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-secondary-600)]"
        >
          {split ? "Usar o mesmo horário de segunda a sexta" : "Definir um horário para cada dia"}
        </button>
      )}
    </div>
  );
}
