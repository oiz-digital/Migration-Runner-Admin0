export type WalletType = "spot" | "futures" | "earn" | "p2p" | "funding";
export type TxStatus = "pending" | "processing" | "completed" | "failed" | "cancelled";
export type TxType =
  | "deposit"
  | "withdrawal"
  | "transfer_in"
  | "transfer_out"
  | "trade_buy"
  | "trade_sell"
  | "fee"
  | "earn_reward"
  | "referral_bonus"
  | "airdrop";

export interface Wallet {
  id: number;
  userId: number;
  coinId: number;
  walletType: WalletType;
  balance: string;
  locked: string;
  available: string;
}

export interface Transaction {
  id: number;
  userId: number;
  coinId: number;
  walletType: WalletType;
  type: TxType;
  status: TxStatus;
  amount: string;
  fee: string;
  txHash: string | null;
  createdAt: string;
}
