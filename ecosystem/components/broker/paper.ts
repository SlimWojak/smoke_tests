import type { FillEvent, OrderIntent } from "../../contracts/events.js";

let seq = 0;

/** Instant paper fill at a fixed spread for smoke tests. */
export function paperFill(intent: OrderIntent, midPrice: number): FillEvent {
  seq += 1;
  const slip = intent.side === "buy" ? 0.01 : -0.01;
  return {
    orderId: `paper-${seq}`,
    symbol: intent.symbol,
    side: intent.side,
    qty: intent.qty,
    price: midPrice + slip,
    ts: Date.now(),
  };
}
