import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

/** "Monday, May 31, 2027", "July 6 – 14, 2027" or "June 2027" when only the month is known. */
export function eventWhen(e: { date: string; end?: string }) {
  const fmt = (iso: string, o: Intl.DateTimeFormatOptions) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { ...o, timeZone: "UTC" });
  if (e.date.length === 7) return fmt(`${e.date}-01`, { month: "long", year: "numeric" });
  if (!e.end || e.end === e.date) return fmt(e.date, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  if (e.date.slice(0, 7) === e.end.slice(0, 7)) return `${fmt(e.date, { month: "long", day: "numeric" })}–${e.end.slice(8).replace(/^0/, "")}, ${e.end.slice(0, 4)}`;
  const y = e.date.slice(0, 4) === e.end.slice(0, 4) ? {} : { year: "numeric" as const };
  return `${fmt(e.date, { month: "long", day: "numeric", ...y })} – ${fmt(e.end, { month: "long", day: "numeric", year: "numeric" })}`;
}
