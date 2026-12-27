import { format, parse, isValid } from "date-fns";

export function formatDisplayDate(isoDate: string): string {
  const parsed = parse(isoDate, "yyyy-MM-dd", new Date());
  if (!isValid(parsed)) return isoDate;
  return format(parsed, "dd MMM yyyy");
}

export function formatFullDateWithWeekday(isoDate: string): string {
  const parsed = parse(isoDate, "yyyy-MM-dd", new Date());
  if (!isValid(parsed)) return isoDate;
  return format(parsed, "EEE, dd MMM yyyy");
}

export function formatShortDayMonth(isoDate: string): string {
  const parsed = parse(isoDate, "yyyy-MM-dd", new Date());
  if (!isValid(parsed)) return isoDate;
  return format(parsed, "dd MMM");
}

export function stepIsoDate(isoDate: string, deltaDays: number): string {
  const parsed = parse(isoDate, "yyyy-MM-dd", new Date());
  if (!isValid(parsed)) return isoDate;
  const next = new Date(parsed);
  next.setDate(next.getDate() + deltaDays);
  return format(next, "yyyy-MM-dd");
}
