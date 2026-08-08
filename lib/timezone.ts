export const STUDIO_TIMEZONE = "Australia/Melbourne";

/**
 * Returns the timezone's UTC offset (in minutes) for the instant `date`.
 * Recomputed per-call (not cached) so DST transitions are handled correctly.
 */
function getTimeZoneOffsetMinutes(date: Date, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = dtf.formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) map[part.type] = part.value;

  const asIfUTC = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    Number(map.hour),
    Number(map.minute),
    Number(map.second)
  );
  return (asIfUTC - date.getTime()) / 60000;
}

/**
 * Converts a wall-clock date + "HH:mm" time, interpreted in `timeZone`, to the
 * corresponding UTC instant. Used to turn Availability rows (studio-local time)
 * into concrete instants for a specific calendar date.
 */
export function zonedTimeToUtc(dateISO: string, timeHHmm: string, timeZone: string): Date {
  const [year, month, day] = dateISO.split("-").map(Number);
  const [hour, minute] = timeHHmm.split(":").map(Number);
  const guess = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
  const offsetMinutes = getTimeZoneOffsetMinutes(guess, timeZone);
  return new Date(guess.getTime() - offsetMinutes * 60000);
}

/**
 * Day-of-week (0=Sun..6=Sat) for a plain "YYYY-MM-DD" calendar date.
 * This is timezone-independent by construction: dateISO already denotes a
 * specific studio-local calendar day, so no conversion is needed here.
 */
export function dayOfWeekFromISO(dateISO: string): number {
  const [year, month, day] = dateISO.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/** Formats a UTC instant as a human-readable string in the given timezone. */
export function formatInTz(date: Date, timeZone: string, opts: Intl.DateTimeFormatOptions = {}): string {
  return new Intl.DateTimeFormat("en-AU", { timeZone, ...opts }).format(date);
}

/** Convenience formatter for booking date/times shown to users. */
export function formatBookingTime(date: Date, timeZone: string = STUDIO_TIMEZONE): string {
  return formatInTz(date, timeZone, {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Today's studio-local calendar date as "YYYY-MM-DD". */
export function todayISOInTz(timeZone: string = STUDIO_TIMEZONE): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const map: Record<string, string> = {};
  for (const p of parts) map[p.type] = p.value;
  return `${map.year}-${map.month}-${map.day}`;
}
