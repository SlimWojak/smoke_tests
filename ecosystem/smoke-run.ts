/**
 * One deterministic pass through the mock stack.
 * Run: npx tsx ecosystem/smoke-run.ts
 */
import { brainStep } from "./components/brain/loop.js";
import { meanReversionV0 } from "./components/cartridge/mean-reversion-v0.js";
import { paperFill } from "./components/broker/paper.js";
import { mockTicks } from "./components/river/mock-stream.js";
import { recordFill, snapshot } from "./components/ledger/store.js";

const SYMBOL = "MOCK";

console.log("=== Tapestry smoke run ===\n");

for (const tick of mockTicks(SYMBOL)) {
  console.log(`RIVER  tick ${tick.symbol} @ ${tick.price}`);

  const signal = meanReversionV0(tick);
  console.log(`CARTRIDGE  ${signal.strategyId} → ${signal.side} (${signal.confidence})`);

  const intent = brainStep(signal);
  if (!intent) {
    console.log("BRAIN  no action\n");
    continue;
  }
  console.log(`BRAIN  order ${intent.side} ${intent.qty} ${intent.symbol}`);

  const fill = paperFill(intent, tick.price);
  recordFill(fill);
  console.log(`BROKER  fill ${fill.orderId} @ ${fill.price}`);

  const pos = snapshot(SYMBOL);
  console.log(`LEDGER  position qty=${pos.qty} avg=${pos.avgPrice.toFixed(2)}\n`);
}

console.log("=== done ===");
