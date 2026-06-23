/**
 * Number parsing and math utilities for crypto trading.
 */

/**
 * Safely parse a string/number to float, returning 0 for invalid input.
 */
export function safeFloat(value: unknown): number {
  if (typeof value === "number") return isNaN(value) ? 0 : value;
  if (typeof value === "string") {
    const n = parseFloat(value);
    return isNaN(n) ? 0 : n;
  }
  return 0;
}

/**
 * Clamp a number between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Round to N decimal places (avoids floating point errors).
 */
export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

/**
 * Calculate percentage change between two values.
 * Returns 0 if `from` is 0.
 */
export function pctChange(from: number, to: number): number {
  if (from === 0) return 0;
  return roundTo(((to - from) / Math.abs(from)) * 100, 2);
}

/**
 * Check if two floating point numbers are equal within a tolerance.
 */
export function approxEqual(a: number, b: number, epsilon = 1e-8): boolean {
  return Math.abs(a - b) < epsilon;
}

/**
 * Sum an array of numeric strings (avoids floating point accumulation errors).
 */
export function sumStrings(values: string[]): string {
  let total = 0;
  for (const v of values) {
    total += safeFloat(v);
  }
  return total.toFixed(8);
}
