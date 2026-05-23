# STRATEGY CARTRIDGE

Pluggable strategy slot. Swap cartridges without rewiring RIVER or BROKER.

**In:** `MarketTick`, `BarClose`  
**Out:** `StrategySignal`

Current cartridges:
- `mean-reversion-v0` — toy logic for smoke only
- `momentum-v0` — buy on uptick, sell on downtick

Select at runtime: `CARTRIDGE=momentum-v0 npx tsx ecosystem/smoke-run.ts`
