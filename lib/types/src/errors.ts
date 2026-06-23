/**
 * Application-level error codes used across API and frontend.
 */
export const ERROR_CODES = {
  // Auth
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  INVALID_CREDENTIALS: "INVALID_CREDENTIALS",
  ACCOUNT_SUSPENDED: "ACCOUNT_SUSPENDED",
  TWO_FA_REQUIRED: "TWO_FA_REQUIRED",

  // Validation
  VALIDATION_ERROR: "VALIDATION_ERROR",
  INVALID_INPUT: "INVALID_INPUT",

  // Resources
  NOT_FOUND: "NOT_FOUND",
  ALREADY_EXISTS: "ALREADY_EXISTS",

  // Trading
  INSUFFICIENT_BALANCE: "INSUFFICIENT_BALANCE",
  MIN_ORDER_SIZE: "MIN_ORDER_SIZE",
  MAX_ORDER_SIZE: "MAX_ORDER_SIZE",
  MARKET_CLOSED: "MARKET_CLOSED",
  PAIR_NOT_FOUND: "PAIR_NOT_FOUND",

  // System
  INTERNAL_ERROR: "INTERNAL_ERROR",
  SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE",
  RATE_LIMIT: "RATE_LIMIT",
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

/**
 * Base class for typed application errors.
 * Use in Express route handlers — set `code` to HTTP status.
 */
export class AppError extends Error {
  constructor(
    public readonly errorCode: ErrorCode,
    message: string,
    public readonly code: number = 500,
    public readonly details?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, string[]>) {
    super(ERROR_CODES.VALIDATION_ERROR, message, 400, details);
    this.name = "ValidationError";
  }
}

export class NotFoundError extends AppError {
  constructor(resource = "Resource") {
    super(ERROR_CODES.NOT_FOUND, `${resource} not found`, 404);
    this.name = "NotFoundError";
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Unauthorized") {
    super(ERROR_CODES.UNAUTHORIZED, message, 401);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Forbidden") {
    super(ERROR_CODES.FORBIDDEN, message, 403);
    this.name = "ForbiddenError";
  }
}

export class InsufficientBalanceError extends AppError {
  constructor() {
    super(ERROR_CODES.INSUFFICIENT_BALANCE, "Insufficient balance", 422);
    this.name = "InsufficientBalanceError";
  }
}

/**
 * Narrow an unknown catch value to Error.
 * Replaces the common `catch (e: any)` pattern.
 */
export function toError(e: unknown): Error {
  if (e instanceof Error) return e;
  return new Error(String(e));
}

/**
 * Extract a typed error code from an unknown catch value.
 */
export function getErrorCode(e: unknown): number {
  if (e instanceof AppError) return e.code;
  if (e !== null && typeof e === "object" && "code" in e) {
    const code = (e as Record<string, unknown>).code;
    if (typeof code === "number") return code;
  }
  return 500;
}
