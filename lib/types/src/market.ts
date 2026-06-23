export type MarketType = "spot" | "futures";

export interface Coin {
  id: number;
  symbol: string;
  name: string;
  decimals: number;
  iconUrl: string | null;
}

export interface TradingPair {
  id: number;
  symbol: string;
  baseId: number;
  quoteId: number;
  baseCoin: Coin;
  quoteCoin: Coin;
  minOrderSize: string;
  maxOrderSize: string;
  takerFee: string;
  makerFee: string;
  isActive: boolean;
}

export interface Ticker {
  symbol: string;
  lastPrice: string;
  change24h: string;
  changePct24h: string;
  high24h: string;
  low24h: string;
  volume24h: string;
  quoteVolume24h: string;
}

export interface OrderBookLevel {
  price: string;
  quantity: string;
  total: string;
}

export interface OrderBook {
  symbol: string;
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  seq: number;
}
