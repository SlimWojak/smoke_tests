# Tapestry playbook — try this in Composer

Reload MCP after `./scripts/setup-mcp.sh`. Enable **Agent** mode.

## 1. Read the board (once project exists)

```
List my open GitHub Projects for SlimWojak. Open "Tapestry Smoke" (or create it and add issues #1–#6 from smoke_tests).

For each project item, show title and Status. Map each [COMPONENT] issue to ecosystem/components/ in this repo.
```

## 2. Align Git ↔ board

```
Read ecosystem/manifest.yaml and compare to open issues in SlimWojak/smoke_tests.

Tell me:
- which components have code stubs vs README only
- which issues should move to "Wiring" or "Smoke Test"
- one suggested next commit (smallest useful diff)
```

## 3. Add a cartridge (rapid iteration)

```
Add a new strategy cartridge `momentum-v0` under ecosystem/components/cartridge/:
- consumes MarketTick
- emits StrategySignal (buy if price rose vs previous tick)
- wire it into ecosystem/smoke-run.ts behind a CARTRIDGE env flag
- open a GitHub issue [CARTRIDGE] momentum-v0 and summarize what you changed
```

## 4. Plumbing check

```
Run npx tsx ecosystem/smoke-run.ts and verify RIVER→CARTRIDGE→BRAIN→BROKER→LEDGER flow.

If anything in manifest.yaml pipes doesn't match contracts/events.ts, fix it and comment on issue #6 [PLUMB].
```

## 5. SDK track (when Node 22 + Projects PAT ready)

```bash
# Node 26 breaks @cursor/sdk sqlite3 — use Node 22 LTS
# brew install node@22 && PATH="/opt/homebrew/opt/node@22/bin:$PATH" npm run orchestrate:tapestry

cd sdk && npm run orchestrate:tapestry
```

See [docs/projects-pat-setup.md](../docs/projects-pat-setup.md) for PAT scopes.
