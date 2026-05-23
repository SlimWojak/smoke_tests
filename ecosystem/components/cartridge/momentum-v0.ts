import type { MarketTick, StrategySignal } from "../../contracts/events.js";

/** Toy momentum: buy if price rose vs previous tick, sell if fell. */
export function momentumV0(tick: MarketTick, prevPrice: number | null): StrategySignal {
  let side: StrategySignal["side"] = "flat";
  if (prevPrice !== null) {
    if (tick.price > prevPrice) side = "buy";
    else if (tick.price < prevPrice) side = "sell";
  }

  return {
    strategyId: "momentum-v0",
    symbol: tick.symbol,
    side,
    confidence: side === "flat" ? 0 : 0.75,
  };
}
