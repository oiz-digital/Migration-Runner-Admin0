/**
 * Date formatting utilities — no external dependencies.
 */

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

/**
 * Relative time string (e.g. "2 minutes ago", "3 days ago").
 * Falls back to formatted date string for old dates (> 30 days).
 */
export function relTime(date: Date | string | number): string {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return "Invalid date";

  const diff = Date.now() - d.getTime();
  const absDiff = Math.abs(diff);
  const suffix = diff >= 0 ? " ago" : " from now";

  if (absDiff < MINUTE) return "just now";
  if (absDiff < HOUR) return `${Math.floor(absDiff / MINUTE)}m${suffix}`;
  if (absDiff < DAY) return `${Math.floor(absDiff / HOUR)}h${suffix}`;
  if (absDiff < WEEK) return `${Math.floor(absDiff / DAY)}d${suffix}`;
  if (absDiff < MONTH) return `${Math.floor(absDiff / WEEK)}w${suffix}`;
  if (absDiff < YEAR) return `${Math.floor(absDiff / MONTH)}mo${suffix}`;

  return fmtDate(d);
}

/**
 * Format a date as a readable string: "12 Jan 2024".
 */
export function fmtDate(date: Date | string | number): string {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return "Invalid date";
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

/**
 * Format a date with time: "12 Jan 2024, 14:35".
 */
export function fmtDateTime(date: Date | string | number): string {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return "Invalid date";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/**
 * Format a date with seconds: "12 Jan 2024, 14:35:07".
 */
export function fmtDateTimeSecs(date: Date | string | number): string {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return "Invalid date";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

/**
 * Get start-of-day UTC timestamp for a given date.
 */
export function startOfDay(date: Date | string | number): Date {
  const d = date instanceof Date ? new Date(date) : new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

/**
 * Check if a date is within the last N days.
 */
export function isWithinDays(date: Date | string | number, days: number): boolean {
  const d = date instanceof Date ? date : new Date(date);
  return Date.now() - d.getTime() < days * DAY;
}
