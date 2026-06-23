/**
 * Standard API response wrapper used across all endpoints.
 */
export interface ApiSuccess<T> {
  ok: true;
  data: T;
}

export interface ApiError {
  ok: false;
  error: string;
  code?: number;
  details?: Record<string, string[]>;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

/**
 * Typed API error — includes `code` for HTTP status mapping.
 */
export interface TypedApiError extends Error {
  code: number;
  details?: Record<string, string[]>;
}

/** Guard: narrow an ApiResponse to ApiSuccess */
export function isApiSuccess<T>(r: ApiResponse<T>): r is ApiSuccess<T> {
  return r.ok === true;
}

/** Guard: narrow an ApiResponse to ApiError */
export function isApiError<T>(r: ApiResponse<T>): r is ApiError {
  return r.ok === false;
}
