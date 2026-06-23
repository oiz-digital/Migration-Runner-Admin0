/** Tailwind breakpoint values in pixels — keep in sync with tailwind.config */
export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  XXL: 1536,
} as const;

/** Toast auto-dismiss durations in milliseconds */
export const TOAST_DURATION = {
  SHORT: 2000,
  DEFAULT: 4000,
  LONG: 7000,
  PERSIST: 0,
} as const;

/** Local storage keys — centralized to avoid typos */
export const STORAGE_KEYS = {
  THEME: "zebvix-theme",
  CHART_INTERVAL: "zebvix-chart-interval",
  ORDER_FORM_TYPE: "zebvix-order-form-type",
  LANGUAGE: "zebvix-language",
} as const;

/** Date/time formatting options */
export const DATE_FORMATS = {
  DATE_ONLY: "DD MMM YYYY",
  DATE_TIME: "DD MMM YYYY, HH:mm",
  DATE_TIME_SECS: "DD MMM YYYY, HH:mm:ss",
  TIME_ONLY: "HH:mm:ss",
  RELATIVE_THRESHOLD_DAYS: 7,
} as const;

/** Chart color palette — consistent across all trading charts */
export const CHART_COLORS = {
  GREEN: "#22c55e",
  RED: "#ef4444",
  BLUE: "#3b82f6",
  VOLUME: "#6b7280",
  GRID: "#1f2937",
} as const;
