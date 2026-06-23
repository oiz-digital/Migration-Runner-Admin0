export const WALLET_TYPES = {
  SPOT: "spot",
  FUTURES: "futures",
  EARN: "earn",
  P2P: "p2p",
  FUNDING: "funding",
} as const;

export const TX_TYPES = {
  DEPOSIT: "deposit",
  WITHDRAWAL: "withdrawal",
  TRANSFER_IN: "transfer_in",
  TRANSFER_OUT: "transfer_out",
  TRADE_BUY: "trade_buy",
  TRADE_SELL: "trade_sell",
  FEE: "fee",
  EARN_REWARD: "earn_reward",
  REFERRAL_BONUS: "referral_bonus",
  AIRDROP: "airdrop",
} as const;

export const TX_STATUSES = {
  PENDING: "pending",
  PROCESSING: "processing",
  COMPLETED: "completed",
  FAILED: "failed",
  CANCELLED: "cancelled",
} as const;

/** Minimum confirmation counts for crypto deposits (by network type) */
export const MIN_CONFIRMATIONS = {
  EVM: 12,
  BTC: 6,
  SOL: 32,
  TRON: 20,
} as const;
