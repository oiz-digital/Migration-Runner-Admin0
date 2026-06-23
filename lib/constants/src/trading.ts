export const ORDER_SIDES = {
  BUY: "buy",
  SELL: "sell",
} as const;

export const ORDER_TYPES = {
  LIMIT: "limit",
  MARKET: "market",
  STOP_LIMIT: "stop_limit",
  STOP_MARKET: "stop_market",
} as const;

export const ORDER_STATUSES = {
  OPEN: "open",
  PARTIAL: "partial",
  FILLED: "filled",
  CANCELLED: "cancelled",
  REJECTED: "rejected",
  EXPIRED: "expired",
} as const;

/** Order statuses that are terminal (no further changes expected) */
export const TERMINAL_ORDER_STATUSES = [
  ORDER_STATUSES.FILLED,
  ORDER_STATUSES.CANCELLED,
  ORDER_STATUSES.REJECTED,
  ORDER_STATUSES.EXPIRED,
] as const;

/** Default pagination sizes */
export const PAGINATION_DEFAULTS = {
  PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  ORDER_BOOK_DEPTH: 25,
  TRADE_HISTORY_LIMIT: 50,
} as const;

/** Precision for price/quantity display */
export const DISPLAY_PRECISION = {
  PRICE: 8,
  QUANTITY: 8,
  FIAT: 2,
  PERCENT: 2,
} as const;

/** WebSocket event names */
export const WS_EVENTS = {
  TICKER: "ticker",
  ORDER_BOOK: "orderbook",
  TRADE: "trade",
  ORDER: "order",
  BALANCE: "balance",
  NOTIFICATION: "notification",
} as const;
