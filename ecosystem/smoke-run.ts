/**
 * One deterministic pass through the mock stack.
 * Run: npx tsx ecosystem/smoke-run.ts
 *      CARTRIDGE=momentum-v0 npx tsx ecosystem/smoke-run.ts
 */
import { brainStep } from "./components/brain/loop.js";
import { meanReversionV0 } from "./components/cartridge/mean-reversion-v0.js";
import { momentumV0 } from "./components/cartridge/momentum-v0.js";
import { paperFill } from "./components/broker/paper.js";
import { mockTicks } from "./components/river/mock-stream.js";
import { recordFill, snapshot } from "./components/ledger/store.js";
import type { MarketTick, StrategySignal } from "./contracts/events.js";

const SYMBOL = "MOCK";
const cartridge = process.env.CARTRIDGE ?? "mean-reversion-v0";

function runCartridge(tick: MarketTick, prevPrice: number | null): StrategySignal {
  if (cartridge === "momentum-v0") return momentumV0(tick, prevPrice);
  return meanReversionV0(tick);
}

console.log(`=== Tapestry smoke run (${cartridge}) ===\n`);

let prevPrice: number | null = null;
for (const tick of mockTicks(SYMBOL)) {
  console.log(`RIVER  tick ${tick.symbol} @ ${tick.price}`);

  const signal = runCartridge(tick, prevPrice);
  console.log(`CARTRIDGE  ${signal.strategyId} → ${signal.side} (${signal.confidence})`);

  const intent = brainStep(signal);
  if (!intent) {
    console.log("BRAIN  no action\n");
    prevPrice = tick.price;
    continue;
  }
  console.log(`BRAIN  order ${intent.side} ${intent.qty} ${intent.symbol}`);

  const fill = paperFill(intent, tick.price);
  recordFill(fill);
  console.log(`BROKER  fill ${fill.orderId} @ ${fill.price}`);

  const pos = snapshot(SYMBOL);
  console.log(`LEDGER  position qty=${pos.qty} avg=${pos.avgPrice.toFixed(2)}\n`);
  prevPrice = tick.price;
}

console.log("=== done ===");
