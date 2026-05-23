import type { MarketTick } from "../../contracts/events.js";

/** Fixed tick sequence for reproducible smoke runs. */
export function* mockTicks(symbol: string): Generator<MarketTick> {
  const prices = [100.0, 100.25, 99.75, 100.5];
  for (let i = 0; i < prices.length; i++) {
    yield { symbol, price: prices[i], ts: 1_700_000_000_000 + i * 1000 };
  }
}
