# Architecture — agentic plumber (one pager)

Illustrative mental model for a sovereign trading stack where **runtime stays deterministic** and **agents operate only on plumbing and coordination**.

---

## Core idea

> **Infra is industrial. Logic is sovereign. Coordination is native (Git). Plumbing is agentic.**

Trading alpha and orchestration logic live in code you own and review. Agents wire modules, run smokes, update GitHub, and leave audit trails — they do not casually edit ATOM or the brain.

---

## Four layers

```
┌──────────────────────────────────────────────────────────────┐
│  COORDINATION   GitHub Issues + Projects + git history       │
│                 Ops canvas, audit trail, human triage        │
├──────────────────────────────────────────────────────────────┤
│  PLUMBER        Cursor Agent (MCP in IDE · SDK headless)     │
│                 Bounded tasks: wire, diagnose, comment, move │
├──────────────────────────────────────────────────────────────┤
│  CONSTITUTION   manifest · contracts · invariants            │
│                 What may connect to what; agent no-go zones  │
├──────────────────────────────────────────────────────────────┤
│  RUNTIME        BRAIN · RIVER · BROKER · ATOM                │
│                 Deterministic processes; no LLM in the loop  │
└──────────────────────────────────────────────────────────────┘
```

| Layer | Source of truth | Agent role |
| --- | --- | --- |
| **Runtime** | Code + process state | None (by default) |
| **Constitution** | Git (`manifest.yaml`, schemas) | Read-only unless you explicitly delegate |
| **Plumber** | Prompts + scripts in repo | Execute bounded wiring tasks |
| **Coordination** | GitHub | Read/write status, issues, comments |

---

## Production mapping (illustrative)

| Tapestry smoke | Real stack |
| --- | --- |
| `manifest.yaml` | Topology — RIVER ↔ ATOM ↔ BROKER pipes |
| `contracts/events.ts` | OrderIntent, Fill, Bar — frozen schemas |
| **RIVER** | DuckDB + parquet data ingress |
| **BROKER** | IBKR / ib_insync / gateway |
| **ATOM** | Hand-tuned algorithm — **sovereign** |
| **CARTRIDGE** | Pluggable strategy slot (swap without rewiring infra) |
| `smoke-run.ts` | Integration smoke gate (not backtest) |
| Project Status | Deploy gates before live capital |

---

## Three clocks (who runs when you're away)

```
Sub-second → minute     RUNTIME          signals, fills, risk
Minute → hour           MECHANICAL       cron, health checks, restarts, alerts
Hour → day              PLUMBER (SDK)    diagnose, issue, board, docs
Ongoing                 COORDINATION     GitHub — what’s open, what shipped
```

**Not in the loop ≠ agent runs the trading brain.** It means mechanical automation handles known paths; agents handle ambiguous plumbing only.

---

## Agent surface (dispatcher)

A thin, cron-friendly layer — not a second brain:

```
        EVENTS
   (parquet_stale · ibkr_down · smoke_fail · trade_entry)
              │
              ▼
        DISPATCHER          ← rules in Git (constitution)
    ┌─────────┼─────────┐
    ▼         ▼         ▼
 script    SDK agent   GitHub
 (fix)    (bounded)   (always audit)
```

**Dispatcher rules (examples):**

- Known failure → script or Temporal workflow first; agent only on repeat failure or unknown cause
- Smoke fail → block project card; SDK plumber comments on issue
- Trade entry → runtime notification (Slack/n8n); agent optional for summaries only
- New cartridge → smoke green → agent moves board; never auto-merge ATOM changes

---

## MCP vs SDK vs workflow engines

| Piece | Job | When |
| --- | --- | --- |
| **MCP** | Agent toolbox (GitHub, TradingView, …) | IDE exploration or attached to SDK runs |
| **Cursor SDK** | Headless agent invocation | Cron, CI, dispatcher |
| **GitHub Projects** | Coordination ledger | Status + audit; not a runtime scheduler |
| **Temporal / n8n** (optional) | Durable or visual glue | Multi-step recovery, webhooks, integrations |

GitHub is the **ops overlay** on Git — not a replacement for Git or for Temporal. Use workflow tools when you need retries, timers, and saga-style wiring between mechanical steps and plumber calls.

---

## Invariants

1. **ATOM/brain logic** — human-reviewed PRs; agents do not ambiently refactor
2. **Smoke before Done** — no “Live” on the board without green deterministic smoke
3. **Every plumbing change** — issue + project item + comment (audit story)
4. **Agents get bounded prompts** — “diagnose RIVER lag, update #2, set In Progress” not “run my trading system”
5. **Constitution lists no-go paths** — agents read it before write operations

---

## What this repo demonstrates

The Tapestry smoke test is a miniature of the above: mock runtime, real GitHub coordination, MCP board moves, cartridge swap (`momentum-v0`), and findings in [FINDINGS.md](./FINDINGS.md).

```bash
npx tsx ecosystem/smoke-run.ts              # runtime gate
./scripts/spec-sync.sh                        # manifest → issues
# Composer + GitHub MCP                      # interactive plumber
# Cursor SDK (Python/TS)                     # scheduled plumber
```

---

*Illustrative — refine when RIVER, IBKR, and ATOM land in a production repo.*
