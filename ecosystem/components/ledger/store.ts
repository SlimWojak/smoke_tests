import type { FillEvent, PositionSnapshot } from "../../contracts/events.js";

const fills: FillEvent[] = [];

export function recordFill(fill: FillEvent): void {
  fills.push(fill);
}

export function snapshot(symbol: string): PositionSnapshot {
  let qty = 0;
  let cost = 0;
  for (const f of fills.filter((x) => x.symbol === symbol)) {
    const signed = f.side === "buy" ? f.qty : -f.qty;
    cost += signed * f.price;
    qty += signed;
  }
  return {
    symbol,
    qty,
    avgPrice: qty === 0 ? 0 : cost / qty,
    ts: Date.now(),
  };
}
