const timeZone = "Europe/London";
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone });
const time = new Intl.DateTimeFormat("en-GB", { timeStyle: "short", timeZone });

// "14:32" for today, and "3 Jan, 14:32" for any other day.
export function formatStarted(startedAt: string, now: Date): string {
  const started = new Date(startedAt);
  const isToday = day.format(started) === day.format(now);
  return isToday ? time.format(started) : `${day.format(started)}, ${time.format(started)}`;
}
