import dayjs from "dayjs";

// Like most feeds: "now", "5m", "3h" and "2d" for the last week, then the date.
export function formatRelative(date: string | Date, now: Date = new Date()): string {
  const then = dayjs(date);
  const seconds = dayjs(now).diff(then, "second");

  if (seconds < 60) return "now";
  if (seconds < 60 * 60) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 24 * 60 * 60) return `${Math.floor(seconds / 3600)}h`;
  if (seconds < 7 * 24 * 60 * 60) return `${Math.floor(seconds / 86400)}d`;
  return then.year() === dayjs(now).year() ? then.format("MMM D") : then.format("MMM D, YYYY");
}

export const formatFull = (date: string | Date) => dayjs(date).format("h:mm A · MMM D, YYYY");
