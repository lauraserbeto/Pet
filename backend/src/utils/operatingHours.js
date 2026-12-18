const AppError = require("./AppError");
const { BUSINESS_TIMEZONE } = require("../useCases/appointments/CalculateAppointmentTotalUseCase");

// Cadastros antigos usam o nome do dia em português.
const DAY_KEYS = {
  Sun: ["sun", "domingo"],
  Mon: ["mon", "segunda"],
  Tue: ["tue", "terca"],
  Wed: ["wed", "quarta"],
  Thu: ["thu", "quinta"],
  Fri: ["fri", "sexta"],
  Sat: ["sat", "sabado"],
};
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const isOpen = (day) =>
  day?.open === true && !day.closed && TIME.test(day.start) && TIME.test(day.end);

/** Data, dia da semana e hora no fuso do negócio. */
function localParts(date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: BUSINESS_TIMEZONE,
      weekday: "short",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map(({ type, value }) => [type, value]),
  );
  return {
    weekday: parts.weekday,
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
  };
}

/**
 * O atendimento do pet sitter precisa caber no horário que ele informou para o
 * dia. Sem nenhum dia aberto informado, não há horário a respeitar.
 */
function assertWithinOperatingHours(hours, startDate, endDate) {
  if (!hours || typeof hours !== "object") return;
  const dayOf = (weekday) => {
    const [key, legacy] = DAY_KEYS[weekday];
    return hours[key] ?? hours[legacy];
  };
  if (!Object.keys(DAY_KEYS).some((weekday) => isOpen(dayOf(weekday)))) return;

  const start = localParts(startDate);
  const end = localParts(endDate);
  const day = dayOf(start.weekday);
  const refuse = (message) => {
    throw new AppError(message, 422, "OUTSIDE_OPERATING_HOURS");
  };
  if (!isOpen(day)) refuse("O pet sitter não atende nesse dia. Escolha outra data.");
  if (start.date !== end.date || start.time < day.start || end.time > day.end)
    refuse(`Nesse dia, o pet sitter atende das ${day.start} às ${day.end}.`);
}

module.exports = { assertWithinOperatingHours };
