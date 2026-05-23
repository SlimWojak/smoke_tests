# Smoke test findings — agentic plumber reference

Headline summary from the Tapestry smoke test (May 2026). Come back here for what we built, what worked, what broke, and what it implies for a real trading stack.

---

## Headline

**Agents belong on the plumbing layer, not in the trading brain.** Git holds structure and invariants. GitHub Projects holds coordination. Cursor + GitHub MCP (in IDE) or Cursor SDK (outside) are viable ways to operate that plumbing — complementary, not competing.

---

## What we built

| Artifact | Purpose |
| --- | --- |
| **Mock ecosystem** | `ecosystem/components/` — BRAIN, RIVER, BROKER, CARTRIDGE, LEDGER stubs |
| **Constitution** | `ecosystem/manifest.yaml` + `ecosystem/contracts/events.ts` — topology and message shapes |
| **Deterministic smoke** | `ecosystem/smoke-run.ts` — reproducible RIVER→CARTRIDGE→BRAIN→BROKER→LEDGER pass |
| **Strategy cartridges** | `mean-reversion-v0`, `momentum-v0` — swappable via `CARTRIDGE` env var |
| **GitHub coordination** | [smoke-test project #3](https://github.com/users/SlimWojak/projects/3) — 7 issues mapped to components |
| **MCP wiring** | `.cursor/mcp.json` via `./scripts/setup-mcp.sh` — GitHub hosted MCP + Projects toolset |
| **Plumber scripts** | `scripts/spec-sync.sh`, bootstrap scripts, SDK stubs in `sdk/` |
| **Playbook** | `ecosystem/PLAYBOOK.md` — prompts for repeating the loop in Composer |

### Live demo we ran

1. Synced spec → GitHub issues (labels, plumber comments)
2. Populated project board and moved cards by Status via MCP
3. Added `momentum-v0` cartridge in Git, smoke-tested, created issue #7, moved board Todo → In Progress → Done
4. Full loop: **code → smoke → issue → project card → audit comment** — without touching core orchestration stubs

---

## What we learned

### MCP vs SDK

| | **MCP in Cursor IDE** | **Cursor SDK (Python/TS)** |
| --- | --- | --- |
| **Role** | Agent's toolbox (GitHub, TradingView, …) | When/how to invoke an agent headlessly |
| **Best for** | Interactive design, exploration, human-in-the-loop | Scheduled gates, CI, cron, your own app |
| **Same tools?** | Yes — SDK can attach the same MCP servers inline | Yes |
| **Verdict** | Use both: IDE to design plumbing, SDK to automate it | |

They are not alternatives. **MCP = tools. SDK = scheduler/orchestrator.**

### Inside IDE vs outside

| Inside Cursor (Composer Agent) | Outside (SDK / scripts) |
| --- | --- |
| Fast iteration, visible tool traces | Reproducible, loggable (`run.id`, exit codes) |
| You steer mid-flight | Unattended smoke gates |
| Great for "add a cartridge" | Great for "nightly spec-sync + board update" |

**Neither should be the trading runtime.** The brain/ATOM stays a separate deterministic process.

### GitHub as coordination canvas

- **Repo** = structure, contracts, components (source of truth)
- **Issues** = one ticket per component or change (#1–#7)
- **Project board** = workflow state (Todo / In Progress / Done)
- **Comments** = agent audit trail (what moved, why, smoke results)

This triad worked naturally. Agents read spec, act on issues/board, leave history — without cluttering code.

### Auth & setup traps (save yourself hours)

| Issue | Fix |
| --- | --- |
| Fine-grained PAT **cannot** access user-owned GitHub Projects | Use **classic PAT** with `read:project` + `project` |
| `.env` PAT ≠ `.cursor/mcp.json` token | Run `./scripts/setup-mcp.sh` after every PAT change |
| Red "GitHub MCP" plugin vs green "USER github" | Use the green USER entry; plugin auth often malformed |
| Default MCP toolset lacks Projects tools | Header: `"X-MCP-Toolsets": "default,projects"` |
| `@cursor/sdk` on Node 26 | Use Node 22 LTS (`.nvmrc` in repo) |

See [projects-pat-setup.md](./projects-pat-setup.md) and [mcp-troubleshooting.md](./mcp-troubleshooting.md).

### Agentic plumber pattern (what actually worked)

```
manifest.yaml (spec)
       ↓
  smoke-run.ts (deterministic validation)
       ↓
  GitHub MCP (issues + project board + comments)
       ↓
  Human reads board + git history — full story
```

Key MCP tools used successfully:

- `projects_list` — read board + Status (fetch field IDs first)
- `projects_write` — move cards, add items
- `issue_write` — create component issues
- `add_issue_comment` — audit trail

---

## Implications for a real trading system

### The four-layer model

```
COORDINATION  — GitHub Projects, issues, git history     ← agents operate here
PLUMBER       — Cursor Agent (MCP / SDK)                 ← wiring, smoke, docs
CONTRACTS     — manifest, schemas, invariants            ← constitution (human-owned)
RUNTIME       — BRAIN · RIVER · BROKER · ATOM              ← deterministic, slop-free
```

### Mapping smoke → production

| Smoke test | Production intent |
| --- | --- |
| `manifest.yaml` | System topology — who talks to whom |
| `contracts/events.ts` | OrderIntent, Fill, Bar — frozen message schema |
| **CARTRIDGE** slot | Pluggable strategies; swap without rewiring RIVER/BROKER |
| **ATOM** (future) | Hand-tuned algorithm — **sovereign, agents don't touch by default** |
| **RIVER** | DuckDB + parquet — million-dollar data infra |
| **BROKER** | IBKR / ib_insync — execution gateway |
| `smoke-run.ts` | Integration smoke, not backtest |
| Project Status columns | Deploy gates before live capital |
| Issue per component | Every wiring change is tracked |

### Thesis (validated)

> **Infra is industrial. Logic is sovereign. Coordination is native (Git). Plumbing is agentic.**

1. **Constitution in Git** — manifest, contracts, invariants; PR review for anything touching ATOM/brain logic
2. **Agents plumb, not trade** — wire modules, run smokes, move boards, comment; never ambient refactors of alpha code
3. **GitHub is the ops surface** — code + issue + card = one narrative
4. **MCP for tools, SDK for schedule** — IDE for design, SDK for 6am gates
5. **Smoke before Done** — no project card hits Live without green deterministic smoke

### Recommended next steps (when moving beyond smoke)

1. Write real `manifest.yaml` for RIVER / ATOM / IBKR topology
2. Add a `CONSTITUTION.md` listing paths agents must not modify
3. Python SDK plumber script for nightly spec-sync + board update
4. TradingView MCP for context (levels, annotations) — plumber layer only
5. Keep ATOM in its own directory with stricter review rules than plumbing scripts

See also [ARCHITECTURE.md](./ARCHITECTURE.md) for the four-layer model and dispatcher concept.

---

## Quick reference

```bash
# Local smoke (no GitHub)
npx tsx ecosystem/smoke-run.ts
CARTRIDGE=momentum-v0 npx tsx ecosystem/smoke-run.ts

# Refresh MCP config from .env
./scripts/setup-mcp.sh

# Sync manifest → issue comments
./scripts/spec-sync.sh

# Board
https://github.com/users/SlimWojak/projects/3
```

**Project:** smoke-test #3 · **Repo:** [SlimWojak/smoke_tests](https://github.com/SlimWojak/smoke_tests)

---

*Disposable lab — safe to archive or fork when building the real stack.*
