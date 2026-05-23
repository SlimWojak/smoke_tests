/** Shared event shapes — the plumbing language between components. */

export interface MarketTick {
  symbol: string;
  price: number;
  ts: number;
}

export interface BarClose {
  symbol: string;
  open: number;
  high: number;
  low: number;
  close: number;
  ts: number;
}

export interface StrategySignal {
  strategyId: string;
  symbol: string;
  side: "buy" | "sell" | "flat";
  confidence: number;
}

export interface OrderIntent {
  symbol: string;
  side: "buy" | "sell";
  qty: number;
  type: "market" | "limit";
  limitPrice?: number;
}

export interface FillEvent {
  orderId: string;
  symbol: string;
  side: "buy" | "sell";
  qty: number;
  price: number;
  ts: number;
}

export interface PositionSnapshot {
  symbol: string;
  qty: number;
  avgPrice: number;
  ts: number;
}
