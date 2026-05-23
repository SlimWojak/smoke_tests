# BRAIN

Orchestrator. Consumes signals and market state, emits order intents after risk checks.

**In:** `StrategySignal`, `MarketTick`, `BarClose`, `FillEvent`  
**Out:** `OrderIntent`, `RiskCheck`

Smoke stub: `loop.ts` runs a single deterministic tick → signal → order cycle.
