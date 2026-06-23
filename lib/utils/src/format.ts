/**
 * Crypto/fiat price and quantity formatting utilities.
 * Single source of truth for display formatting across admin and user-portal.
 */

const INR_FORMATTER = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const USD_FORMATTER = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Format a number as INR currency string.
 * @example fmtINR(1234567.89) → "₹12,34,567.89"
 */
export function fmtINR(value: number | string): string {
  const n = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(n)) return "₹0.00";
  return INR_FORMATTER.format(n);
}

/**
 * Format a number as USD currency string.
 * @example fmtUSD(1234.56) → "$1,234.56"
 */
export function fmtUSD(value: number | string): string {
  const n = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(n)) return "$0.00";
  return USD_FORMATTER.format(n);
}

/**
 * Format a crypto price with adaptive precision.
 * - Very small prices (< 0.01): 8 decimal places
 * - Small prices (< 1): 6 decimal places
 * - Normal prices: 2 decimal places
 */
export function fmtPrice(value: number | string, precision?: number): string {
  const n = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(n)) return "0.00";
  if (precision !== undefined) return n.toFixed(precision);
  if (n < 0.01) return n.toFixed(8);
  if (n < 1) return n.toFixed(6);
  if (n < 100) return n.toFixed(4);
  return n.toFixed(2);
}

/**
 * Format a quantity with up to 8 decimal places, trimming trailing zeros.
 */
export function fmtQty(value: number | string, decimals = 8): string {
  const n = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(n)) return "0";
  return parseFloat(n.toFixed(decimals)).toString();
}

/**
 * Format a percentage with sign.
 * @example fmtPct(2.5) → "+2.50%"  |  fmtPct(-1.3) → "-1.30%"
 */
export function fmtPct(value: number | string, decimals = 2): string {
  const n = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(n)) return "0.00%";
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(decimals)}%`;
}

/**
 * Compact number formatting for large values.
 * @example fmtCompact(1_234_567) → "1.23M"
 */
export function fmtCompact(value: number | string): string {
  const n = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(n)) return "0";
  if (Math.abs(n) >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (Math.abs(n) >= 1e3) return `${(n / 1e3).toFixed(2)}K`;
  return n.toFixed(2);
}
