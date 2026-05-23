# Track A — Cursor SDK + Composer 2.5

Scripted agents that orchestrate GitHub Projects. Two sub-modes to compare:

1. **SDK + inline GitHub MCP** — agent uses official GitHub MCP tools (same as IDE track)
2. **SDK + gh CLI** — agent shells out via `gh` (fallback when MCP setup is painful)

## Setup

```bash
cd sdk
npm install
cp ../.env.example ../.env   # CURSOR_API_KEY required; GITHUB_PAT for MCP mode
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run smoke:list-projects` | SDK agent lists GitHub Projects for `GITHUB_OWNER` via inline MCP |
| `npm run smoke:scenario -- S1` | Runs scenario prompt from `experiments/scenarios.md` (stub — extend as you go) |

Configure target owner via env:

```bash
export GITHUB_OWNER=SlimWojak
export GITHUB_PROJECT_NUMBER=1   # when running item scenarios
```

## Inline GitHub MCP

The smoke script passes the hosted GitHub MCP server on agent creation:

```typescript
mcpServers: [{
  name: "github",
  url: "https://api.githubcopilot.com/mcp/",
  headers: { Authorization: `Bearer ${process.env.GITHUB_PAT}` },
}]
```

**Remember:** inline MCP servers are **not persisted on `Agent.resume()`** — pass them again on resume calls.

## Local vs cloud

Scripts default to **local** runtime (`cwd` = repo root). For cloud:

```typescript
cloud: {
  repos: [{ url: "https://github.com/SlimWojak/smoke_tests", startingRef: "main" }],
}
```

Cloud agents can still use HTTP MCP with `headers` — Cursor backend redacts them before the VM sees config.

## Observability tips

- Log `agent.agentId` and `run.id` immediately after `send()`
- Distinguish thrown `CursorAgentError` (never started) from `result.status === "error"` (started, failed)
- Always call `run.wait()` even if you skip streaming

## vs MCP-in-IDE

| | SDK | MCP in IDE |
| --- | --- | --- |
| Reproducible | Yes — code + env | Prompt history only |
| CI / cron | Yes | No |
| Debug | Logs, run IDs | Tool trace in chat |
| Setup | API key + PAT in env | MCP config in Cursor |
| Best fit | Automation | Exploration |
