# Tapestry — disposable trading ecosystem smoke test

Git holds **structure and contracts**. GitHub Projects holds **coordination**. The runtime is deterministic stubs — the point is how fluidly we can build and maintain both layers agentically.

```
┌─────────────────────────────────────────────────────────┐
│              GitHub Project (coordination)              │
│   Backlog → Design → Wiring → Smoke Test → Done         │
└──────────────────────────┬──────────────────────────────┘
                           │ issues ↔ components
┌──────────────────────────▼──────────────────────────────┐
│                    smoke_tests repo                     │
│  ecosystem/manifest.yaml  ← topology                    │
│  ecosystem/contracts/     ← event shapes (plumbing)     │
│  ecosystem/components/    ← BRAIN RIVER BROKER …        │
└─────────────────────────────────────────────────────────┘
```

## Components

| Component | Role | Path |
| --- | --- | --- |
| **BRAIN** | Orchestrator, risk gate | `ecosystem/components/brain/` |
| **RIVER** | Data ingress (mock ticks) | `ecosystem/components/river/` |
| **BROKER** | Paper execution | `ecosystem/components/broker/` |
| **CARTRIDGE** | Strategy plugin slot | `ecosystem/components/cartridge/` |
| **LEDGER** | Fill audit / positions | `ecosystem/components/ledger/` |

Topology lives in [`ecosystem/manifest.yaml`](./ecosystem/manifest.yaml).

## Quick runs

```bash
# 1. Local deterministic stack (no GitHub)
npx tsx ecosystem/smoke-run.ts

# 2. Wire MCP for IDE agent
./scripts/setup-mcp.sh   # creates .cursor/mcp.json from .env

# 3. Bootstrap GitHub Project + issues (after first push)
./scripts/bootstrap-github.sh

# 4. SDK agent reads the board
cd sdk && npm run orchestrate:tapestry
```

## What we're learning

- Can Composer + GitHub MCP **read and steer** a project board that mirrors repo structure?
- Can Cursor SDK **script** the same orchestration for CI/cron?
- How fast can we **add a cartridge**, update manifest pipes, and reflect it on the board?

This is pure exploration — delete when done.

**Findings summary:** [docs/FINDINGS.md](./docs/FINDINGS.md) — what we built, learned, and implications for a real trading stack.

**Architecture one-pager:** [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — four layers, dispatcher, MCP vs SDK.

## Original smoke-test tracks

See [`experiments/scenarios.md`](./experiments/scenarios.md) for generic S0–S5 scenarios and [`mcp/README.md`](./mcp/README.md) / [`sdk/README.md`](./sdk/README.md) for track details.
