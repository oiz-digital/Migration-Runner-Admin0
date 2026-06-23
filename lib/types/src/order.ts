export type OrderSide = "buy" | "sell";
export type OrderType = "limit" | "market" | "stop_limit" | "stop_market";
export type OrderStatus =
  | "open"
  | "partial"
  | "filled"
  | "cancelled"
  | "rejected"
  | "expired";

export interface Order {
  id: number;
  userId: number;
  pairId: number;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  status: OrderStatus;
  price: string;
  quantity: string;
  filledQty: string;
  remainingQty: string;
  avgFillPrice: string | null;
  isBot: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Trade {
  id: number;
  orderId: number;
  pairId: number;
  symbol: string;
  side: OrderSide;
  price: string;
  quantity: string;
  fee: string;
  feeCoinId: number;
  createdAt: string;
}

export interface PlaceOrderParams {
  pairId: number;
  side: OrderSide;
  type: OrderType;
  price?: string;
  quantity: string;
  stopPrice?: string;
}
