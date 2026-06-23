/**
 * Type guards and narrowing utilities.
 * Prefer these over `as any` casts and manual `typeof` checks.
 */

/**
 * Check if a value is a non-null object.
 */
export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Check if a value is a non-empty string.
 */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Check if a value is a finite number.
 */
export function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && isFinite(value);
}

/**
 * Narrow an unknown catch value to an Error.
 */
export function toError(e: unknown): Error {
  if (e instanceof Error) return e;
  if (isNonEmptyString(e)) return new Error(e);
  return new Error(String(e));
}

/**
 * Extract the HTTP status code from an unknown error object.
 */
export function getErrorStatusCode(e: unknown, fallback = 500): number {
  if (!isObject(e)) return fallback;
  const code = e["code"] ?? e["status"] ?? e["statusCode"];
  if (typeof code === "number" && code >= 100 && code < 600) return code;
  return fallback;
}

/**
 * Assert that a value is non-null/undefined (throws if it is).
 * Use instead of `value!` non-null assertions.
 */
export function assertDefined<T>(value: T | null | undefined, label = "Value"): T {
  if (value === null || value === undefined) {
    throw new Error(`${label} must be defined`);
  }
  return value;
}

/**
 * Exhaustive switch guard — ensures all union members are handled.
 * Place in `default:` branch of a switch on a discriminated union.
 */
export function assertNever(value: never, label?: string): never {
  throw new Error(`Unhandled case${label ? ` for ${label}` : ""}: ${String(value)}`);
}
