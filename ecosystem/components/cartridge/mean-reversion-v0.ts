import type { MarketTick, StrategySignal } from "../../contracts/events.js";

/** Toy mean-reversion: buy below 100, sell above 100.25 */
export function meanReversionV0(tick: MarketTick): StrategySignal {
  let side: StrategySignal["side"] = "flat";
  if (tick.price < 100) side = "buy";
  else if (tick.price > 100.25) side = "sell";

  return {
    strategyId: "mean-reversion-v0",
    symbol: tick.symbol,
    side,
    confidence: side === "flat" ? 0 : 0.8,
  };
}
