import type { OrderIntent, StrategySignal } from "../../contracts/events.js";

/** Deterministic one-shot: signal in → order out. No randomness. */
export function brainStep(signal: StrategySignal): OrderIntent | null {
  if (signal.side === "flat" || signal.confidence < 0.5) return null;
  return {
    symbol: signal.symbol,
    side: signal.side,
    qty: 1,
    type: "market",
  };
}
