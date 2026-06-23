/**
 * String utility functions.
 */

/**
 * Truncate a string with ellipsis.
 * @example truncate("Hello World", 8) → "Hello..."
 */
export function truncate(str: string, maxLength: number, ellipsis = "..."): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - ellipsis.length) + ellipsis;
}

/**
 * Mask a sensitive string, showing only the last N characters.
 * @example maskSensitive("1234567890", 4) → "••••••7890"
 */
export function maskSensitive(str: string, visibleChars = 4): string {
  if (str.length <= visibleChars) return str;
  return "•".repeat(str.length - visibleChars) + str.slice(-visibleChars);
}

/**
 * Format a trading pair symbol for display.
 * @example formatPairSymbol("BTCUSDT") → "BTC/USDT"
 */
export function formatPairSymbol(symbol: string, separator = "/"): string {
  const knownQuotes = ["USDT", "USDC", "BTC", "ETH", "BNB", "INR", "BUSD"];
  for (const quote of knownQuotes) {
    if (symbol.endsWith(quote)) {
      const base = symbol.slice(0, -quote.length);
      return `${base}${separator}${quote}`;
    }
  }
  return symbol;
}

/**
 * Slugify a string (for URLs / identifiers).
 * @example slugify("Hello World!") → "hello-world"
 */
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Capitalize the first letter of each word.
 */
export function titleCase(str: string): string {
  return str.replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Generate a short hash-like ID (NOT cryptographically secure — UI use only).
 */
export function shortId(): string {
  return Math.random().toString(36).slice(2, 9);
}
